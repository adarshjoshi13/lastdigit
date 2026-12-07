import {
    AdMob,
    type BannerAdOptions,
    BannerAdSize,
    BannerAdPosition,
    type AdLoadInfo,
    InterstitialAdPluginEvents,
    type AdMobError,
    RewardInterstitialAdPluginEvents,
    type AdMobRewardItem,
} from '@capacitor-community/admob'
import { Capacitor } from '@capacitor/core'

// ── Ad Unit IDs ──────────────────────────────────────────────
// 🔴 Switch TEST_MODE to false before publishing to Play Store
const TEST_MODE = true

const AD_UNITS = TEST_MODE
    ? {
        // Google's official test ad IDs — always show ads immediately
        banner: 'ca-app-pub-3940256099942544/6300978111',
        interstitial: 'ca-app-pub-3940256099942544/1033173712',
        rewardedInterstitial: 'ca-app-pub-3940256099942544/5354046379',
    }
    : {
        // Your real AdMob ad unit IDs
        banner: 'ca-app-pub-4135716635988120/6269400924',
        interstitial: 'ca-app-pub-4135716635988120/9562099477',
        rewardedInterstitial: 'ca-app-pub-4135716635988120/7665729726',
    }

// ── Initialise AdMob once at app startup ─────────────────────
// To find your device ID: run app with TEST_MODE=false and check logcat for
// "Use AdRequest.Builder.addTestDevice("XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX")"
// Then add that hash here to get test ads only on your device.
const MY_TEST_DEVICES: string[] = [
    // e.g. 'A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6',
]

export async function initAdMob(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return
    try {
        await AdMob.initialize({
            testingDevices: MY_TEST_DEVICES,
            initializeForTesting: TEST_MODE,
        })
        console.log('[AdMob] initialized')
    } catch (e) {
        console.error('[AdMob] init error', e)
    }
}

// ── Banner Ad ────────────────────────────────────────────────
export async function showBannerAd(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return
    try {
        const options: BannerAdOptions = {
            adId: AD_UNITS.banner,
            adSize: BannerAdSize.ADAPTIVE_BANNER,
            position: BannerAdPosition.BOTTOM_CENTER,
            margin: 0,
            isTesting: false,
        }
        await AdMob.showBanner(options)
        console.log('[AdMob] banner shown')
    } catch (e) {
        console.error('[AdMob] banner error', e)
    }
}

export async function hideBannerAd(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return
    try {
        await AdMob.hideBanner()
    } catch (e) {
        console.error('[AdMob] hide banner error', e)
    }
}

export async function removeBannerAd(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return
    try {
        await AdMob.removeBanner()
    } catch (e) {
        console.error('[AdMob] remove banner error', e)
    }
}

// ── Interstitial Ad ──────────────────────────────────────────
export async function showInterstitialAd(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return
    try {
        const options = { adId: AD_UNITS.interstitial, isTesting: false }

        const loadedListener = await AdMob.addListener(
            InterstitialAdPluginEvents.Loaded,
            async (_info: AdLoadInfo) => {
                await AdMob.showInterstitial()
                await loadedListener.remove()
            },
        )

        const failListener = await AdMob.addListener(
            InterstitialAdPluginEvents.FailedToLoad,
            async (error: AdMobError) => {
                console.error('[AdMob] interstitial failed to load', error)
                await failListener.remove()
                await loadedListener.remove()
            },
        )

        await AdMob.prepareInterstitial(options)
    } catch (e) {
        console.error('[AdMob] interstitial error', e)
    }
}

// ── Rewarded Interstitial Ad ─────────────────────────────────
// Shows a full-screen video ad (user CANNOT skip).
// onComplete() is called only after the user watches the full ad.
// If the ad fails to load, onComplete() is still called so the user
// is never permanently blocked from navigating.
export async function showRewardedInterstitialAd(onComplete: () => void): Promise<void> {
    // On web/desktop just navigate straight away
    if (!Capacitor.isNativePlatform()) {
        onComplete()
        return
    }

    try {
        const options = { adId: AD_UNITS.rewardedInterstitial, isTesting: false }

        // Rewarded = user watched the full ad ✅
        const rewardedListener = await AdMob.addListener(
            RewardInterstitialAdPluginEvents.Rewarded,
            async (_reward: AdMobRewardItem) => {
                console.log('[AdMob] rewarded interstitial completed')
                await rewardedListener.remove()
                onComplete()
            },
        )

        // Ad dismissed without completing (user closed early via back button on some devices)
        const dismissedListener = await AdMob.addListener(
            RewardInterstitialAdPluginEvents.Dismissed,
            async () => {
                console.log('[AdMob] rewarded interstitial dismissed')
                await dismissedListener.remove()
                // Still navigate — the ad was shown, don't block forever
                onComplete()
            },
        )

        // Failed to load — navigate directly so user is not stuck
        const failListener = await AdMob.addListener(
            RewardInterstitialAdPluginEvents.FailedToLoad,
            async (error: AdMobError) => {
                console.error('[AdMob] rewarded interstitial failed', error)
                await failListener.remove()
                await rewardedListener.remove()
                await dismissedListener.remove()
                onComplete()
            },
        )

        // Loaded → show it immediately
        const loadedListener = await AdMob.addListener(
            RewardInterstitialAdPluginEvents.Loaded,
            async (_info: AdLoadInfo) => {
                await loadedListener.remove()
                await AdMob.showRewardInterstitialAd()
            },
        )

        await AdMob.prepareRewardInterstitialAd(options)
    } catch (e) {
        console.error('[AdMob] rewarded interstitial error', e)
        // Always let the user through if something crashes
        onComplete()
    }
}

