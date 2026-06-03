import { Capacitor } from "@capacitor/core";
import { AdMob, BannerAdPosition, BannerAdSize, MaxAdContentRating } from "@capacitor-community/admob";

const admobBannerId = import.meta.env.VITE_ADMOB_BANNER_AD_UNIT_ID || "ca-app-pub-3940256099942544/6300978111";

export function isNativeAndroid() {
  return Capacitor.getPlatform() === "android";
}

export async function initializeAds(showAds: boolean) {
  if (!isNativeAndroid() || !showAds) return;

  await AdMob.initialize({
    initializeForTesting: import.meta.env.DEV,
    tagForChildDirectedTreatment: false,
    tagForUnderAgeOfConsent: false,
    maxAdContentRating: MaxAdContentRating.Teen
  });

  await AdMob.showBanner({
    adId: admobBannerId,
    adSize: BannerAdSize.ADAPTIVE_BANNER,
    position: BannerAdPosition.BOTTOM_CENTER,
    isTesting: import.meta.env.DEV,
    npa: true
  });
}

export async function hideAds() {
  if (!isNativeAndroid()) return;
  await AdMob.removeBanner().catch(() => undefined);
}
