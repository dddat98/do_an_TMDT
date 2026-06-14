import axios from "axios";
import type { ShippingCalculation } from "../types";

const GEOCODING_API = "https://nominatim.openstreetmap.org/search";
const DEFAULT_WAREHOUSE_LAT = 21.0285;
const DEFAULT_WAREHOUSE_LNG = 105.8542;
const BASE_DISTANCE_KM = 10;
const BASE_FEE_VND = 10000;
const ADDITIONAL_FEE_PER_KM = 1000;

function calculateHaversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculateShippingFeeFromDistance(distance: number): number {
  if (distance <= BASE_DISTANCE_KM) {
    return BASE_FEE_VND;
  }
  const additionalKm = Math.ceil(distance - BASE_DISTANCE_KM);
  return BASE_FEE_VND + additionalKm * ADDITIONAL_FEE_PER_KM;
}

async function getCoordinatesFromAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    // Try using localStorage cache first
    const cacheKey = `geocoding_${address}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const response = await axios.get(GEOCODING_API, {
      params: {
        q: address,
        format: "json",
        limit: 1,
      },
      timeout: 5000,
    });

    if (response.data && response.data.length > 0) {
      const coords = {
        lat: parseFloat(response.data[0].lat),
        lng: parseFloat(response.data[0].lon),
      };
      localStorage.setItem(cacheKey, JSON.stringify(coords));
      return coords;
    }

    return null;
  } catch (error) {
    console.error("Error getting coordinates from address:", error);
    return null;
  }
}

async function calculateShippingFee(
  sellerLocation: { lat: number; lng: number } | undefined,
  buyerAddress: string
): Promise<ShippingCalculation> {
  try {
    const warehouseLat = sellerLocation?.lat ?? DEFAULT_WAREHOUSE_LAT;
    const warehouseLng = sellerLocation?.lng ?? DEFAULT_WAREHOUSE_LNG;

    const buyerCoords = await getCoordinatesFromAddress(buyerAddress);

    if (!buyerCoords) {
      return {
        distance: BASE_DISTANCE_KM,
        fee: BASE_FEE_VND,
      };
    }

    const distance = calculateHaversineDistance(
      warehouseLat,
      warehouseLng,
      buyerCoords.lat,
      buyerCoords.lng
    );

    const fee = calculateShippingFeeFromDistance(distance);

    return {
      distance: Math.round(distance * 100) / 100,
      fee,
    };
  } catch (error) {
    console.error("Error calculating shipping fee:", error);
    return {
      distance: BASE_DISTANCE_KM,
      fee: BASE_FEE_VND,
    };
  }
}

export default {
  calculateShippingFee,
  calculateShippingFeeFromDistance,
  getCoordinatesFromAddress,
};
