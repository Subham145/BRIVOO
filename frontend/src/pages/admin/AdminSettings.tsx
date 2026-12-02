import React, { useState, useEffect, useRef } from 'react';
import { SiteSettings, HeroSlide, ShiprocketStatus, OccasionCardConfig } from '../../types';
import { api } from '../../services/api';
import { 
  Save, 
  Check, 
  Sliders, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff,
  Sparkles, 
  Layers, 
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Settings as SettingsIcon,
  Truck,
  AlertTriangle,
  ShieldCheck,
  Banknote,
  TrendingDown,
  TrendingUp,
  Info,
  Zap
} from 'lucide-react';

interface AdminSettingsProps {
  settings: SiteSettings;
  onRefresh: () => void;
  initialTab?: 'pricing' | 'slider' | 'occasions' | 'store' | 'shiprocket';
}

const PRESET_IMAGES = [
  {
    name: 'Italian Villa Resort (Daylight)',
    url: 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212745/brivoo/assets/hero_slide_1.jpg',
    tag: 'Summer Linen'
  },
  {
    name: 'Mediterranean Dusk Coastal Balcony',
    url: 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212744/brivoo/assets/hero_slide_2.jpg',
    tag: 'Evening Atelier'
  },
  {
    name: 'Architectural Poolside Terrace',
    url: 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212723/brivoo/assets/hero_slide_3.jpg',
    tag: 'Quiet Luxury'
  },
  {
    name: 'Minimalist Studio Monochrome',
    url: 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212740/brivoo/assets/hero.jpg',
    tag: 'Core Essentials'
  }
];

const DEFAULT_OCCASION_CARDS: OccasionCardConfig[] = [
  {
    id: 'occ-festive',
    title: 'Festive Wear',
    subtitle: 'Vibrant embroidery & celebratory silks',
    tag: 'Diwali Special',
    image: '',
    query: 'Women’s Kurta Sets',
  },
  {
    id: 'occ-daily',
    title: 'Daily Wear',
    subtitle: 'Breathable cottons & effortless style',
    tag: 'All-Day Comfort',
    image: '',
    query: 'Women’s Tops',
  },
  {
    id: 'occ-office',
    title: 'Office Wear',
    subtitle: 'Sophisticated solids & sleek silhouettes',
    tag: 'Professional Chic',
    image: '',
    query: 'Co-Ord Sets',
  },
  {
    id: 'occ-party',
    title: 'Party Wear',
    subtitle: 'Statement outfits & glamorous cuts',
    tag: 'Evening Glow',
    image: '',
    query: 'Women’s Long Kurtas',
  },
];

export const AdminSettings: React.FC<AdminSettingsProps> = ({ settings, onRefresh, initialTab }) => {
  const [activeTab, setActiveTab] = useState<'pricing' | 'slider' | 'occasions' | 'store' | 'shiprocket'>(initialTab || 'slider');

  // General settings
  const [announcement, setAnnouncement] = useState(settings?.announcement || 'FREE SHIPPING ON ALL ORDERS ABOVE ₹1999');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(settings?.freeShippingThreshold?.toString() || '1999');
  const [storeEmail, setStoreEmail] = useState(settings?.storeEmail || 'concierge@brivoo.com');
  const [storePhone, setStorePhone] = useState(settings?.storePhone || '+91 8000 554 999');
  const [enableCod, setEnableCod] = useState(settings?.enableCod !== false);
  const [prepaidDiscountEnabled, setPrepaidDiscountEnabled] = useState(settings?.prepaidDiscountEnabled !== false);
  const [prepaidDiscount, setPrepaidDiscount] = useState(String(settings?.prepaidDiscount ?? 50));
  const [prepaidDiscountType, setPrepaidDiscountType] = useState<'fixed' | 'percentage'>(settings?.prepaidDiscountType || 'fixed');
  const [codSurchargeEnabled, setCodSurchargeEnabled] = useState(settings?.codSurchargeEnabled === true);
  const [codSurcharge, setCodSurcharge] = useState(String(settings?.codSurcharge ?? 0));
  const [simulatedPrice, setSimulatedPrice] = useState<number>(1000);

  // Shiprocket API Settings
  const [srEmail, setSrEmail] = useState(settings?.shiprocketEmail || 'brivo0504@gmail.com');
  const [srPassword, setSrPassword] = useState('SflMA^8rx9NF7vbtnxCNvyTDCIv#WvIg');
  const [showSrPassword, setShowSrPassword] = useState(false);
  const [srChannelId, setSrChannelId] = useState(settings?.shiprocketChannelId || '8083356');
  const [srPickupLocation, setSrPickupLocation] = useState(settings?.shiprocketPickupLocation || 'BRIVOO Atelier Mumbai');
  const [autoPushToShiprocket, setAutoPushToShiprocket] = useState(settings?.autoPushToShiprocket || false);
  const [srStatus, setSrStatus] = useState<ShiprocketStatus | null>(null);
  const [testingSr, setTestingSr] = useState(false);
  const [srMsg, setSrMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Hero Slider settings
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState<number>(0);
  const [heroSliderSpeedMs, setHeroSliderSpeedMs] = useState(
    String(settings?.heroSliderSpeedMs || 4500)
  );
  const heroImageInputRef = useRef<HTMLInputElement>(null);
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);
  const [heroUploadMessage, setHeroUploadMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [heroImagePreview, setHeroImagePreview] = useState<string | null>(null);

  // Shop by Occasion Cards settings
  const [occasionCards, setOccasionCards] = useState<OccasionCardConfig[]>(
    settings?.occasionCards && settings.occasionCards.length > 0
      ? settings.occasionCards
      : DEFAULT_OCCASION_CARDS
  );
  const [uploadingOccasionIdx, setUploadingOccasionIdx] = useState<number | null>(null);
  const [occasionMsg, setOccasionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab || 'slider');
  }, [initialTab]);

  useEffect(() => {
    if (!settings) return;
    setPrepaidDiscountEnabled(settings.prepaidDiscountEnabled !== false);
    setPrepaidDiscount(String(settings.prepaidDiscount ?? 50));
    setPrepaidDiscountType(settings.prepaidDiscountType || 'fixed');
    setCodSurchargeEnabled(settings.codSurchargeEnabled === true);
    setCodSurcharge(String(settings.codSurcharge ?? 0));
    if (settings.occasionCards && settings.occasionCards.length > 0) {
      setOccasionCards(settings.occasionCards);
    }
  }, [settings]);

  useEffect(() => {
    if (settings?.heroSlides && settings.heroSlides.length > 0) {
      setSlides(settings.heroSlides);
    } else {
      // Default slides
      setSlides([
        {
          id: 'slide-1',
          image: 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212745/brivoo/assets/hero_slide_1.jpg',
          badge: 'SPRING / SUMMER 2026 • ATELIER RESORT',
          titleLine1: 'TIMELESS STYLE.',
          titleHighlight: 'PREMIUM YOU.',
          subtext: 'Elevated essentials cut from 100% master-grade European flax linen. Minimal, breathable, and effortlessly sophisticated.',
          featurePill: '100% Certified European Flax Linen',
          garmentName: 'Linen Camp Collar Shirt',
          garmentPrice: '₹1,799',
          garmentTag: 'TRENDING NOW',
          garmentSub: 'Pre-washed 180 GSM Softness',
          primaryCtaText: 'SHOP MEN',
          secondaryCtaText: 'SHOP WOMEN',
          active: true
        },
        {
          id: 'slide-2',
          image: 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212744/brivoo/assets/hero_slide_2.jpg',
          badge: 'EVENING ATELIER • LIMITED EDITION',
          titleLine1: 'MEDITERRANEAN DUSK.',
          titleHighlight: 'QUIET LUXURY.',
          subtext: 'Tailored waistcoats and relaxed pleated trousers. Structured European tailoring engineered with breathable Italian flax.',
          featurePill: 'Handcrafted French Seam Finishes',
          garmentName: 'Tailored Linen Waistcoat',
          garmentPrice: '₹2,199',
          garmentTag: 'ATELIER SPECIAL',
          garmentSub: 'Structured Linen Blend',
          primaryCtaText: 'EXPLORE ATELIER',
          secondaryCtaText: 'SHOP COLLECTION',
          active: true
        }
      ]);
    }
  }, [settings]);

  const currentSlide = slides[selectedSlideIndex] || slides[0];

  const handleMoveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;

    const next = [...slides];
    [next[index], next[target]] = [next[target], next[index]];
    setSlides(next);
    setSelectedSlideIndex(target);
  };

  const handleHeroImageUpload = async (file?: File) => {
    if (!file) return;

    setHeroUploadMessage(null);
    setHeroImagePreview(null);

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setHeroUploadMessage({
        type: 'error',
        text: 'Only JPG, PNG and WEBP images are allowed.'
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setHeroUploadMessage({
        type: 'error',
        text: 'Image size must be 5 MB or less.'
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setHeroImagePreview(previewUrl);
    setUploadingHeroImage(true);

    try {
      const imageData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Could not read selected image.'));
        };
        reader.onerror = () => reject(new Error('Could not read selected image.'));
        reader.readAsDataURL(file);
      });

      const token = localStorage.getItem('brivoo_token');

      if (!token) {
        throw new Error('Please log in again. Admin session is missing.');
      }

      const response = await fetch('/api/products/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ image: imageData })
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(result.message || 'Image upload failed.');
      }

      handleUpdateCurrentSlide('image', result.data.url);
      setHeroUploadMessage({
        type: 'success',
        text: 'Image uploaded successfully. Save Hero Slider Live to publish it.'
      });
    } catch (error) {
      setHeroUploadMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Image upload failed.'
      });
    } finally {
      URL.revokeObjectURL(previewUrl);
      setHeroImagePreview(null);
      setUploadingHeroImage(false);

      if (heroImageInputRef.current) {
        heroImageInputRef.current.value = '';
      }
    }
  };

  const handleUpdateCurrentSlide = (field: keyof HeroSlide, value: any) => {
    setSlides(prev => {
      const next = [...prev];
      if (next[selectedSlideIndex]) {
        next[selectedSlideIndex] = { ...next[selectedSlideIndex], [field]: value };
      }
      return next;
    });
  };

  const handleAddNewSlide = () => {
    const newSlide: HeroSlide = {
      id: 'slide-' + Date.now(),
      image: 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212723/brivoo/assets/hero_slide_3.jpg',
      badge: 'NEW CAPSULE DROP • EDITION 2026',
      titleLine1: 'EFFORTLESS LUXURY.',
      titleHighlight: 'MODERN MINIMAL.',
      subtext: 'Handcrafted garments with clean architectural drapes and featherweight comfort.',
      featurePill: 'Organic Certified Flax',
      garmentName: 'Minimalist Relaxed Fit Garment',
      garmentPrice: '₹1,999',
      garmentTag: 'NEW ARRIVAL',
      garmentSub: 'Relaxed Silhouette',
      primaryCtaText: 'SHOP NOW',
      secondaryCtaText: 'EXPLORE',
      active: true
    };
    const next = [...slides, newSlide];
    setSlides(next);
    setSelectedSlideIndex(next.length - 1);
  };

  const handleDeleteSlide = (index: number) => {
    if (slides.length <= 1) {
      alert('You must keep at least one hero slide active!');
      return;
    }
    const next = slides.filter((_, i) => i !== index);
    setSlides(next);
    setSelectedSlideIndex(Math.max(0, index - 1));
  };

  const handleOccasionImageUpload = async (index: number, file?: File) => {
    if (!file) return;
    setOccasionMsg(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setOccasionMsg({ type: 'error', text: 'Please upload a valid JPG, PNG, or WebP image.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setOccasionMsg({ type: 'error', text: 'Image must be 10MB or smaller.' });
      return;
    }
    setUploadingOccasionIdx(index);
    try {
      const imageData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Could not read selected image.'));
        };
        reader.onerror = () => reject(new Error('Could not read selected image.'));
        reader.readAsDataURL(file);
      });

      const token = localStorage.getItem('brivoo_token');
      if (!token) {
        throw new Error('Please log in again. Admin session is missing.');
      }

      const response = await fetch('/api/products/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ image: imageData }),
      });

      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(result.message || 'Image upload failed.');
      }

      setOccasionCards((prev) =>
        prev.map((card, i) => (i === index ? { ...card, image: result.data.url } : card))
      );
      setOccasionMsg({
        type: 'success',
        text: 'Image uploaded! Click "Save Shop by Occasion Live" to publish changes.',
      });
    } catch (err: any) {
      setOccasionMsg({ type: 'error', text: err.message || 'Image upload failed.' });
    } finally {
      setUploadingOccasionIdx(null);
    }
  };

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings({
        announcement,
        freeShippingThreshold: Number(freeShippingThreshold),
        storeEmail,
        storePhone,
        enableCod,
        prepaidDiscountEnabled,
        prepaidDiscount: Math.max(0, Number(prepaidDiscount) || 0),
        prepaidDiscountType,
        codSurchargeEnabled,
        codSurcharge: Math.max(0, Number(codSurcharge) || 0),
        heroSlides: slides,
        heroSliderSpeedMs: Math.max(2000, Math.min(15000, Number(heroSliderSpeedMs) || 4500)),
        occasionCards,
        // Also keep primary heroImage synced with first slide
        heroImage: slides[0]?.image || 'https://res.cloudinary.com/xj8uhkhu/image/upload/f_auto,q_auto/v1796212745/brivoo/assets/hero_slide_1.jpg',
        heroSubtext: slides[0]?.subtext || ''
      });
      onRefresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    api.getShiprocketStatus().then(status => {
      setSrStatus(status);
    }).catch(err => console.error('Shiprocket status load error:', err));
  }, []);

  const handleTestShiprocketConnection = async () => {
    setTestingSr(true);
    setSrMsg(null);
    try {
      const res = await api.getShiprocketStatus();
      setSrStatus(res);
      if (res.connected) {
        setSrMsg({ 
          type: 'success', 
          text: `Shiprocket API connected successfully! Channel: ${res.channelName || res.channelId}, Company: ${res.companyName}, Live Wallet Balance: ₹${res.walletBalance}` 
        });
      } else {
        setSrMsg({ type: 'error', text: res.error || 'Connection failed' });
      }
    } catch (err: any) {
      setSrMsg({ type: 'error', text: err.message || 'Failed to connect to Shiprocket API' });
    } finally {
      setTestingSr(false);
    }
  };

  const handleSaveShiprocket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSrMsg(null);
    try {
      await api.updateShiprocketSettings({
        email: srEmail,
        password: srPassword,
        channelId: srChannelId,
        defaultPickupLocation: srPickupLocation,
        autoPushToShiprocket
      });
      await api.updateSettings({
        shiprocketEmail: srEmail,
        shiprocketChannelId: srChannelId,
        shiprocketPickupLocation: srPickupLocation,
        autoPushToShiprocket
      });
      onRefresh();
      const status = await api.getShiprocketStatus();
      setSrStatus(status);
      setSaved(true);
      setSrMsg({ type: 'success', text: 'Shiprocket configuration and API credentials saved live!' });
      setTimeout(() => setSaved(false), 3500);
    } catch (err: any) {
      setSrMsg({ type: 'error', text: err.message || 'Failed to update Shiprocket settings' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-[#1A1A1A]">
      
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-amber-50 rounded-xl text-[#C5A059] border border-amber-200">
              <Sliders className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-stone-900">Storefront Design & Logistics API Settings</h2>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Customize the storefront hero background images, slider campaign posters, badges, and Shiprocket courier integration.
          </p>
        </div>

        {/* Tab switch */}

        <div className="flex flex-wrap items-center bg-[#FAF7F2] p-1.5 rounded-xl border border-[#E6DFC5] text-xs font-semibold gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('pricing')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
              activeTab === 'pricing'
                ? 'bg-[#141414] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Banknote className="w-4 h-4 text-[#C5A059]" />
            <span>Prepaid vs COD Pricing</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('slider')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
              activeTab === 'slider'
                ? 'bg-[#141414] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-[#C5A059]" />
            <span>Hero Slider Posters ({slides.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('occasions')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
              activeTab === 'occasions'
                ? 'bg-[#141414] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <span>Shop by Occasion ({occasionCards.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('store')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
              activeTab === 'store'
                ? 'bg-[#141414] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            <span>Brand & Header</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('shiprocket')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
              activeTab === 'shiprocket'
                ? 'bg-[#141414] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Truck className="w-4 h-4 text-[#C5A059]" />
            <span>Shiprocket API</span>
            {srStatus?.connected && (
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            )}
          </button>
        </div>
      </div>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Hero Slider & Settings saved successfully! The storefront has been updated live.</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-700">Live on Storefront</span>
        </div>
      )}

      {/* DEDICATED PREPAID VS COD PRICING & SURCHARGE MANAGER */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          {(() => {
            const currentSimPrice = Number(simulatedPrice) || 1000;
            const numPrepaidDiscount = Number(prepaidDiscount) || 0;
            const numCodSurcharge = Number(codSurcharge) || 0;

            const simPrepaidDiscountAmount = prepaidDiscountEnabled
              ? (prepaidDiscountType === 'percentage'
                  ? Math.round((currentSimPrice * Math.min(100, Math.max(0, numPrepaidDiscount))) / 100)
                  : Math.min(numPrepaidDiscount, currentSimPrice))
              : 0;
            const simPrepaidFinal = Math.max(0, currentSimPrice - simPrepaidDiscountAmount);

            const simCodFeeAmount = (enableCod && codSurchargeEnabled) ? Math.max(0, numCodSurcharge) : 0;
            const simCodFinal = currentSimPrice + simCodFeeAmount;

            const simTotalSavings = simPrepaidDiscountAmount + simCodFeeAmount;

            return (
              <>
                {/* 1-Click Strategy Presets Bar */}
                <div className="bg-white p-5 rounded-2xl border border-[#E6DFC5] shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6DFC5] pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-[#C5A059]" />
                        <span>Quick Strategy Presets (1-Click Application)</span>
                      </h3>
                      <p className="text-xs text-stone-500">
                        Choose a proven D2C pricing strategy to automatically set Prepaid discounts & COD fees.
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-[#8C6D2D] bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 self-start sm:self-auto">
                      Click to auto-apply rules
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPrepaidDiscountEnabled(true);
                        setPrepaidDiscount('50');
                        setPrepaidDiscountType('fixed');
                        setEnableCod(true);
                        setCodSurchargeEnabled(true);
                        setCodSurcharge('50');
                      }}
                      className="p-3 text-left rounded-xl border border-emerald-300 bg-emerald-50/60 hover:bg-emerald-100/70 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-emerald-950">🌟 Recommended D2C</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white">₹100 Difference</span>
                      </div>
                      <p className="text-[11px] text-emerald-800 mt-1">Prepaid: <strong>₹50 OFF</strong> | COD: <strong>+₹50 Extra</strong></p>
                      <p className="text-[10px] text-emerald-700 opacity-80 mt-0.5">Perfect balance of online savings & RTO protection.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPrepaidDiscountEnabled(true);
                        setPrepaidDiscount('100');
                        setPrepaidDiscountType('fixed');
                        setEnableCod(true);
                        setCodSurchargeEnabled(true);
                        setCodSurcharge('80');
                      }}
                      className="p-3 text-left rounded-xl border border-[#C5A059]/40 bg-amber-50/50 hover:bg-amber-100/60 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-stone-900">🔥 Aggressive Prepaid</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-amber-700 text-white">₹180 Difference</span>
                      </div>
                      <p className="text-[11px] text-stone-700 mt-1">Prepaid: <strong>₹100 OFF</strong> | COD: <strong>+₹80 Extra</strong></p>
                      <p className="text-[10px] text-stone-500 mt-0.5">Drives 80%+ shoppers straight to UPI and Cards.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPrepaidDiscountEnabled(true);
                        setPrepaidDiscount('5');
                        setPrepaidDiscountType('percentage');
                        setEnableCod(true);
                        setCodSurchargeEnabled(true);
                        setCodSurcharge('60');
                      }}
                      className="p-3 text-left rounded-xl border border-stone-200 bg-[#FAF7F2] hover:bg-stone-200/60 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-stone-900">📊 5% Percentage Rule</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-stone-800 text-white">Dynamic %</span>
                      </div>
                      <p className="text-[11px] text-stone-700 mt-1">Prepaid: <strong>5% OFF</strong> | COD: <strong>+₹60 Extra</strong></p>
                      <p className="text-[10px] text-stone-500 mt-0.5">Bigger discounts for larger luxury cart values.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPrepaidDiscountEnabled(true);
                        setPrepaidDiscount('50');
                        setPrepaidDiscountType('fixed');
                        setEnableCod(true);
                        setCodSurchargeEnabled(false);
                        setCodSurcharge('0');
                      }}
                      className="p-3 text-left rounded-xl border border-stone-200 bg-white hover:bg-stone-50 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-stone-900">💳 Prepaid Discount Only</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-stone-200 text-stone-800">Discount Only</span>
                      </div>
                      <p className="text-[11px] text-stone-700 mt-1">Prepaid: <strong>₹50 OFF</strong> | COD: <strong>₹0 Extra</strong></p>
                      <p className="text-[10px] text-stone-500 mt-0.5">Reward online payers without penalizing COD users.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPrepaidDiscountEnabled(false);
                        setPrepaidDiscount('0');
                        setEnableCod(true);
                        setCodSurchargeEnabled(true);
                        setCodSurcharge('75');
                      }}
                      className="p-3 text-left rounded-xl border border-stone-200 bg-white hover:bg-stone-50 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-stone-900">📦 COD Surcharge Only</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-stone-200 text-stone-800">Fee Only</span>
                      </div>
                      <p className="text-[11px] text-stone-700 mt-1">Prepaid: <strong>₹0 OFF</strong> | COD: <strong>+₹75 Extra</strong></p>
                      <p className="text-[10px] text-stone-500 mt-0.5">Purely covers logistics courier cash collection cost.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPrepaidDiscountEnabled(false);
                        setPrepaidDiscount('0');
                        setEnableCod(true);
                        setCodSurchargeEnabled(false);
                        setCodSurcharge('0');
                      }}
                      className="p-3 text-left rounded-xl border border-stone-200 bg-white hover:bg-stone-50 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-stone-900">⚖️ Flat Equal Pricing</span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">Zero Diff</span>
                      </div>
                      <p className="text-[11px] text-stone-700 mt-1">Prepaid: <strong>₹0</strong> | COD: <strong>₹0</strong></p>
                      <p className="text-[10px] text-stone-500 mt-0.5">Same payable amount regardless of payment method.</p>
                    </button>
                  </div>
                </div>

                {/* LIVE INTERACTIVE PRICE DIFFERENCE SIMULATOR */}
                <div className="bg-gradient-to-br from-[#141414] to-stone-900 text-white p-6 rounded-3xl border border-stone-800 shadow-2xl relative overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#C5A059]/10 rounded-full blur-2xl pointer-events-none"></div>

                  <div className="relative z-10 space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="p-1.5 bg-[#C5A059]/20 text-[#C5A059] rounded-lg border border-[#C5A059]/30">
                            <Sparkles className="w-4 h-4" />
                          </span>
                          <h3 className="font-extrabold text-base tracking-tight text-white">
                            Live Customer Price Difference Simulator
                          </h3>
                        </div>
                        <p className="text-xs text-stone-400 mt-1">
                          Test how the price difference behaves in real-time on any product value.
                        </p>
                      </div>

                      {/* Test Product Amount Selector */}
                      <div className="flex items-center space-x-2 bg-white/5 p-1.5 rounded-xl border border-white/10">
                        <span className="text-xs text-stone-400 pl-2">Sample Product:</span>
                        <div className="relative w-28">
                          <span className="absolute left-2.5 top-2 text-stone-400 font-bold text-xs">₹</span>
                          <input
                            type="number"
                            min="100"
                            step="50"
                            value={simulatedPrice}
                            onChange={e => setSimulatedPrice(Number(e.target.value) || 0)}
                            className="w-full bg-stone-800 text-white font-bold pl-6 pr-2 py-1.5 rounded-lg text-xs focus:outline-none border border-white/10 focus:border-[#C5A059]"
                          />
                        </div>
                        <div className="hidden sm:flex space-x-1">
                          {[500, 1000, 2000].map(amt => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setSimulatedPrice(amt)}
                              className={`px-2 py-1 rounded text-[10px] font-bold transition-colors ${
                                simulatedPrice === amt
                                  ? 'bg-[#C5A059] text-stone-950 font-black'
                                  : 'bg-white/10 text-stone-300 hover:bg-white/20'
                              }`}
                            >
                              ₹{amt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Side-by-side Visual Comparison Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                      {/* PREPAID COLUMN (KAM AMOUNT) */}
                      <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4 relative">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                                💳
                              </div>
                              <div>
                                <h4 className="font-extrabold text-sm text-emerald-300">Online Prepaid</h4>
                                <p className="text-[10px] text-emerald-400/80">UPI / Card / NetBanking</p>
                              </div>
                            </div>
                            <span className="text-[9.5px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500 text-emerald-950 font-black">
                              Kam Amount
                            </span>
                          </div>

                          <div className="pt-2">
                            <p className="text-3xl font-extrabold text-white tracking-tight">
                              ₹{simPrepaidFinal.toLocaleString('en-IN')}
                            </p>
                            <p className="text-xs text-emerald-400 font-semibold mt-1">
                              {simPrepaidDiscountAmount > 0 ? (
                                <span className="flex items-center gap-1">
                                  <TrendingDown className="w-3.5 h-3.5" />
                                  <span>-₹{simPrepaidDiscountAmount} Instant Online Savings</span>
                                </span>
                              ) : (
                                <span className="text-stone-400">Standard Price (₹0 Discount)</span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="bg-emerald-900/30 p-2.5 rounded-xl border border-emerald-500/20 text-[11px] text-emerald-300/90 leading-relaxed">
                          {prepaidDiscountEnabled ? (
                            <span>Customer pays <strong>₹{simPrepaidDiscountAmount} less</strong> than original item price.</span>
                          ) : (
                            <span className="text-stone-400">Prepaid discount is currently disabled.</span>
                          )}
                        </div>
                      </div>

                      {/* COD COLUMN (ZADA AMOUNT) */}
                      <div className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-5 flex flex-col justify-between space-y-4 relative">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                                📦
                              </div>
                              <div>
                                <h4 className="font-extrabold text-sm text-amber-300">Cash on Delivery</h4>
                                <p className="text-[10px] text-amber-400/80">Doorstep Cash Payment</p>
                              </div>
                            </div>
                            <span className="text-[9.5px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500 text-amber-950 font-black">
                              Zada Amount
                            </span>
                          </div>

                          <div className="pt-2">
                            <p className="text-3xl font-extrabold text-white tracking-tight">
                              ₹{simCodFinal.toLocaleString('en-IN')}
                            </p>
                            <p className="text-xs text-amber-400 font-semibold mt-1">
                              {simCodFeeAmount > 0 ? (
                                <span className="flex items-center gap-1">
                                  <TrendingUp className="w-3.5 h-3.5" />
                                  <span>+₹{simCodFeeAmount} Extra COD Handling Fee</span>
                                </span>
                              ) : (
                                <span className="text-stone-400">Standard Price (₹0 Extra Fee)</span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="bg-amber-900/30 p-2.5 rounded-xl border border-amber-500/20 text-[11px] text-amber-300/90 leading-relaxed">
                          {!enableCod ? (
                            <span className="text-rose-400 font-bold">COD option is completely disabled for shoppers.</span>
                          ) : codSurchargeEnabled && simCodFeeAmount > 0 ? (
                            <span>Customer pays <strong>₹{simCodFeeAmount} extra</strong> for Cash on Delivery service.</span>
                          ) : (
                            <span className="text-stone-400">No extra surcharge fee is charged for COD.</span>
                          )}
                        </div>
                      </div>

                      {/* SUMMARY BENEFIT COLUMN */}
                      <div className="bg-stone-800/80 border border-[#C5A059]/40 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-extrabold text-sm text-[#C5A059]">Net Benefit to Customer</h4>
                            <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/30">
                              Conversion Impact
                            </span>
                          </div>

                          <div className="pt-2">
                            <p className="text-3xl font-extrabold text-[#D4AF37] tracking-tight">
                              ₹{simTotalSavings.toLocaleString('en-IN')}
                            </p>
                            <p className="text-xs text-stone-300 mt-1 font-medium">
                              Cheaper online than COD!
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1 text-xs text-stone-300 border-t border-white/10 pt-3">
                          <div className="flex justify-between">
                            <span className="text-stone-400">Online Discount:</span>
                            <span className="text-emerald-400 font-bold">-₹{simPrepaidDiscountAmount}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-stone-400">COD Avoided Fee:</span>
                            <span className="text-amber-400 font-bold">+₹{simCodFeeAmount}</span>
                          </div>
                          <div className="flex justify-between font-extrabold text-[#C5A059] pt-1 border-t border-white/5">
                            <span>Total Motivation:</span>
                            <span>Save ₹{simTotalSavings}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* TWO-COLUMN CONFIGURATION FORMS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                  {/* CARD 1: PREPAID SETTINGS (AMOUNT KAM RAKHNA) */}
                  <div className="bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-xs space-y-5">
                    <div className="flex items-center justify-between border-b border-[#E6DFC5] pb-3">
                      <div className="flex items-center space-x-2">
                        <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                          <TrendingDown className="w-4 h-4" />
                        </span>
                        <div>
                          <h3 className="font-extrabold text-sm text-stone-900">Prepaid Online Discount</h3>
                          <p className="text-[11px] text-stone-500">Amount kam rakhna hai (Incentive for UPI / Cards)</p>
                        </div>
                      </div>

                      {/* Master Toggle */}
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prepaidDiscountEnabled}
                          onChange={e => setPrepaidDiscountEnabled(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                    </div>

                    <div className="space-y-4">
                      {/* Discount Mode Selector: Fixed vs Percentage */}
                      <div>
                        <label className="block text-xs font-bold mb-1.5 text-stone-800">
                          Discount Calculation Mode
                        </label>
                        <div className="grid grid-cols-2 gap-2 bg-[#FAF7F2] p-1 rounded-xl border border-[#E6DFC5]">
                          <button
                            type="button"
                            onClick={() => setPrepaidDiscountType('fixed')}
                            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                              prepaidDiscountType === 'fixed'
                                ? 'bg-[#141414] text-white shadow-xs'
                                : 'text-stone-600 hover:text-stone-900'
                            }`}
                          >
                            <span>Fixed Amount (₹)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrepaidDiscountType('percentage')}
                            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                              prepaidDiscountType === 'percentage'
                                ? 'bg-[#141414] text-white shadow-xs'
                                : 'text-stone-600 hover:text-stone-900'
                            }`}
                          >
                            <span>Percentage (%)</span>
                          </button>
                        </div>
                      </div>

                      {/* Discount Value */}
                      <div>
                        <label className="block text-xs font-bold mb-1 text-stone-800">
                          {prepaidDiscountType === 'percentage' ? 'Prepaid Discount Percentage (%)' : 'Prepaid Discount Amount (₹)'}
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-3 text-stone-500 font-bold text-xs">
                            {prepaidDiscountType === 'percentage' ? '%' : '₹'}
                          </span>
                          <input
                            type="number"
                            min="0"
                            max={prepaidDiscountType === 'percentage' ? 100 : 5000}
                            value={prepaidDiscount}
                            onChange={e => setPrepaidDiscount(e.target.value)}
                            disabled={!prepaidDiscountEnabled}
                            className={`w-full p-2.5 pl-8 bg-white border border-[#E6DFC5] rounded-xl text-xs font-extrabold focus:outline-none focus:border-[#C5A059] ${
                              !prepaidDiscountEnabled ? 'opacity-40 cursor-not-allowed bg-stone-100' : ''
                            }`}
                          />
                        </div>
                        <p className="text-[11px] text-stone-500 mt-1">
                          {prepaidDiscountType === 'percentage'
                            ? `Deducts ${prepaidDiscount || 0}% from the subtotal when paying with UPI/Card.`
                            : `Deducts flat ₹${prepaidDiscount || 0} once per order on online payments.`}
                        </p>
                      </div>

                      {/* Customer Checkout Teaser Preview */}
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 space-y-1.5">
                        <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-600" />
                          <span>Customer Checkout Preview</span>
                        </span>
                        <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
                          <span>You save with online payment:</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">
                            {prepaidDiscountType === 'percentage' ? `${prepaidDiscount}% OFF` : `-₹${prepaidDiscount} OFF`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CARD 2: CASH ON DELIVERY SETTINGS (AMOUNT ZADA RAKHNA / EXTRA FEE) */}
                  <div className="bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-xs space-y-5">
                    <div className="flex items-center justify-between border-b border-[#E6DFC5] pb-3">
                      <div className="flex items-center space-x-2">
                        <span className="p-2 bg-amber-100 text-amber-900 rounded-xl">
                          <TrendingUp className="w-4 h-4" />
                        </span>
                        <div>
                          <h3 className="font-extrabold text-sm text-stone-900">Cash on Delivery (COD) Rules</h3>
                          <p className="text-[11px] text-stone-500">Amount thoda zada rakhna hai (Extra Handling / Surcharge)</p>
                        </div>
                      </div>

                      {/* Master Toggle */}
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={codSurchargeEnabled}
                          onChange={e => setCodSurchargeEnabled(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                      </label>
                    </div>

                    <div className="space-y-4">
                      {/* Enable/Disable COD Completely */}
                      <label className="flex items-start space-x-3 p-3 rounded-xl border border-stone-200 bg-[#FAF7F2] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enableCod}
                          onChange={e => setEnableCod(e.target.checked)}
                          className="w-4 h-4 mt-0.5 text-[#C5A059] rounded focus:ring-[#C5A059]"
                        />
                        <div>
                          <span className="text-xs font-bold text-stone-900 block">Offer Cash on Delivery to Customers</span>
                          <span className="text-[11px] text-stone-500">Uncheck to disable COD storewide (Strictly Prepaid Online Only).</span>
                        </div>
                      </label>

                      {/* COD Surcharge Fee (Zada Amount) */}
                      <div>
                        <label className="block text-xs font-bold mb-1 text-stone-800">
                          COD Surcharge / Extra Handling Fee (₹)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-3 text-stone-500 font-bold text-xs">₹</span>
                          <input
                            type="number"
                            min="0"
                            step="10"
                            value={codSurcharge}
                            onChange={e => setCodSurcharge(e.target.value)}
                            disabled={!codSurchargeEnabled || !enableCod}
                            className={`w-full p-2.5 pl-8 bg-white border border-[#E6DFC5] rounded-xl text-xs font-extrabold focus:outline-none focus:border-[#C5A059] ${
                              !codSurchargeEnabled || !enableCod ? 'opacity-40 cursor-not-allowed bg-stone-100' : ''
                            }`}
                          />
                        </div>
                        <p className="text-[11px] text-stone-500 mt-1">
                          Added as an extra fee on top of the subtotal only when Cash on Delivery is selected.
                        </p>
                      </div>

                      {/* Customer Checkout COD Badge Preview */}
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5">
                        <span className="text-[10px] uppercase font-bold text-amber-900 tracking-wider flex items-center gap-1">
                          <Info className="w-3 h-3 text-amber-700" />
                          <span>Customer Checkout Preview</span>
                        </span>
                        <div className="flex items-center justify-between text-xs font-semibold text-amber-950">
                          <span>COD Selection Badge:</span>
                          <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-bold text-[10px] border border-amber-300">
                            {Number(codSurcharge) > 0 ? `+₹${codSurcharge} Fee` : 'Standard (₹0 Fee)'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* SAVE BUTTON BANNER */}
                <div className="bg-white p-5 rounded-2xl border border-[#E6DFC5] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#E6DFC5] flex items-center justify-center text-[#C5A059]">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-extrabold text-sm text-stone-900">Apply Pricing Rules Immediately</p>
                      <p className="text-xs text-stone-500">
                        Settings are updated instantaneously across Cart Drawer, Checkout Modal, and Order placement.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSaveAll()}
                    disabled={saving}
                    className="w-full sm:w-auto bg-[#141414] hover:bg-[#C5A059] text-white hover:text-stone-950 px-8 py-3.5 rounded-xl font-bold uppercase tracking-wider transition-all shadow-lg flex items-center justify-center space-x-2 shrink-0 active:scale-98"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving Rules...' : 'Save Payment Pricing Rules Live'}</span>
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* HERO SLIDER TAB */}
      {activeTab === 'slider' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          
          {/* Slides Carousel Manager Ribbon */}
          <div className="bg-white p-5 rounded-2xl border border-[#E6DFC5] shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-stone-900">Background Poster Slides ({slides.length})</h3>
                <p className="text-[11px] text-stone-500">Click a slide to edit its image, titles, garment pill, and CTA buttons.</p>
              </div>

              <button
                type="button"
                onClick={handleAddNewSlide}
                className="px-4 py-2 bg-stone-100 hover:bg-[#C5A059] text-stone-800 hover:text-stone-950 font-bold rounded-xl text-xs transition-colors flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Hero Slide</span>
              </button>
            </div>

            {/* Slide Cards Ribbon */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {slides.map((s, idx) => {
                const isSelected = idx === selectedSlideIndex;
                return (
                  <div
                    key={s.id || idx}
                    onClick={() => setSelectedSlideIndex(idx)}
                    className={`relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all group ${
                      isSelected
                        ? 'border-[#C5A059] ring-2 ring-[#C5A059]/30 shadow-md scale-[1.01]'
                        : 'border-[#E6DFC5] hover:border-stone-400 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="h-28 w-full relative bg-stone-900">
                      <img
                        src={s.image}
                        alt={`Slide ${idx + 1}`}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      
                      {/* Top Badges */}
                      <div className="absolute top-2 left-2 flex items-center space-x-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#141414]/90 text-white font-mono">
                          Slide #{idx + 1}
                        </span>
                        {s.active ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500 text-white">
                            Active
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-stone-500 text-white">
                            Hidden
                          </span>
                        )}
                      </div>

                      {/* Slide reorder controls */}
                      <div className="absolute bottom-2 right-2 flex gap-1 z-10">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={(e) => { e.stopPropagation(); handleMoveSlide(idx, -1); }}
                          className="px-2 py-1 rounded bg-black/75 text-white text-[10px] disabled:opacity-30"
                          title="Move slide left"
                        >←</button>
                        <button
                          type="button"
                          disabled={idx === slides.length - 1}
                          onClick={(e) => { e.stopPropagation(); handleMoveSlide(idx, 1); }}
                          className="px-2 py-1 rounded bg-black/75 text-white text-[10px] disabled:opacity-30"
                          title="Move slide right"
                        >→</button>
                      </div>

                      {/* Delete icon */}
                      {slides.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSlide(idx);
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white transition-colors"
                          title="Delete slide"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Bottom Slide Info */}
                      <div className="absolute bottom-2 left-2 right-2 text-white">
                        <p className="text-[11px] font-bold truncate">{s.titleLine1} {s.titleHighlight}</p>
                        <p className="text-[9px] text-[#D4AF37] font-medium truncate">{s.garmentName} • {s.garmentPrice}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Slide Editor Panel */}
          {currentSlide && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Image Selection & Presets (5 cols) */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E6DFC5]">
                  <div>
                    <h4 className="font-bold text-sm text-stone-900">
                      Poster Image for Slide #{selectedSlideIndex + 1}
                    </h4>
                    <p className="text-[11px] text-stone-500">Pick from luxury presets or input a custom image URL.</p>
                  </div>

                  {/* Active Toggle */}
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <span className="text-[11px] font-bold text-stone-700">Display Slide:</span>
                    <input
                      type="checkbox"
                      checked={currentSlide.active !== false}
                      onChange={e => handleUpdateCurrentSlide('active', e.target.checked)}
                      className="w-4 h-4 text-[#C5A059] rounded focus:ring-[#C5A059]"
                    />
                  </label>
                </div>

                {/* Live Large Preview */}
                <div className="relative rounded-xl overflow-hidden border border-[#E6DFC5] aspect-video bg-stone-900 shadow-inner group">
                  <img
                    src={currentSlide.image}
                    alt="Active Slide Preview"
                    className="w-full h-full"
                    style={{
                      objectFit: currentSlide.imageFit || 'contain',
                      objectPosition: currentSlide.imagePosition || 'center center'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
                  
                  {/* Overlay text mock */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[9px] font-mono tracking-widest text-[#D4AF37] uppercase font-bold block mb-1">
                      {currentSlide.badge}
                    </span>
                    <h3 className="text-base font-bold leading-tight">
                      {currentSlide.titleLine1}{' '}
                      <span className="text-[#D4AF37]">{currentSlide.titleHighlight}</span>
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Image Fit</label>
                    <select
                      value={currentSlide.imageFit || 'contain'}
                      onChange={e => handleUpdateCurrentSlide('imageFit', e.target.value)}
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs"
                    >
                      <option value="contain">Contain - show full image</option>
                      <option value="cover">Cover - fill hero area</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Image Position</label>
                    <select
                      value={currentSlide.imagePosition || 'center center'}
                      onChange={e => handleUpdateCurrentSlide('imagePosition', e.target.value)}
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs"
                    >
                      <option value="center center">Center</option>
                      <option value="center top">Top</option>
                      <option value="center bottom">Bottom</option>
                      <option value="left center">Left</option>
                      <option value="right center">Right</option>
                    </select>
                  </div>
                </div>

                {/* Preset Fast Picker */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-2">
                    Select Quick Luxury Poster Preset:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PRESET_IMAGES.map((preset, pIdx) => {
                      const isCurrent = currentSlide.image === preset.url;
                      return (
                        <div
                          key={pIdx}
                          onClick={() => handleUpdateCurrentSlide('image', preset.url)}
                          className={`p-2 rounded-xl border cursor-pointer transition-all flex items-center space-x-2 ${
                            isCurrent
                              ? 'bg-amber-50 border-[#C5A059] ring-1 ring-[#C5A059]'
                              : 'bg-[#FAF7F2] border-[#E6DFC5] hover:border-stone-400'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.name}
                            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-stone-300"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-stone-900 truncate">{preset.name}</p>
                            <span className="text-[9px] text-[#C5A059] font-semibold">{preset.tag}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Direct System Image Upload */}
                <div className="p-4 rounded-xl border border-dashed border-[#C5A059] bg-[#FAF7F2] space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Upload Image From Your Computer
                    </label>
                    <p className="text-[10px] text-stone-500">
                      Select a JPG, PNG or WEBP image. Maximum size: 5 MB.
                    </p>
                  </div>

                  <input
                    ref={heroImageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={e => handleHeroImageUpload(e.target.files?.[0])}
                  />

                  <button
                    type="button"
                    disabled={uploadingHeroImage}
                    onClick={() => heroImageInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[#141414] hover:bg-[#C5A059] text-white hover:text-stone-950 text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    <ImageIcon className="w-4 h-4" />
                    {uploadingHeroImage ? 'Uploading Image...' : 'Choose Image From Computer'}
                  </button>

                  {heroImagePreview && (
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold text-stone-600">Selected image preview:</p>
                      <img
                        src={heroImagePreview}
                        alt="Selected hero image"
                        className="w-full max-h-40 object-contain rounded-lg border border-[#E6DFC5] bg-white"
                      />
                    </div>
                  )}

                  {heroUploadMessage && (
                    <p className={`text-[11px] font-semibold ${
                      heroUploadMessage.type === 'success'
                        ? 'text-emerald-700'
                        : 'text-red-600'
                    }`}>
                      {heroUploadMessage.text}
                    </p>
                  )}
                </div>

                {/* Custom Image URL Input */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Or Custom Image URL / Path:
                  </label>
                  <input
                    type="text"
                    value={currentSlide.image}
                    onChange={e => handleUpdateCurrentSlide('image', e.target.value)}
                    placeholder="/images/hero_slide_1.jpg or https://..."
                    className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#C5A059]"
                    required
                  />
                  <p className="text-[10px] text-stone-400 mt-1">Recommended size: 1920x1080 (16:9 widescreen poster).</p>
                </div>
              </div>

              {/* Right Column: Titles, Badges, Garment Details (7 cols) */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-xs space-y-4">
                <div className="pb-3 border-b border-[#E6DFC5]">
                  <h4 className="font-bold text-sm text-stone-900">Typography & Interactive Floating Garment Capsule</h4>
                  <p className="text-[11px] text-stone-500">Fine-tune the copy, pricing tag, and button actions for this slide.</p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E6DFC5]">
                  <h5 className="text-[11px] font-black uppercase tracking-wider text-stone-700 mb-3">Hero Element Visibility</h5>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {([
                      ['showBadge', 'Badge'],
                      ['showTitle', 'Heading'],
                      ['showDescription', 'Description'],
                      ['showPrimaryCta', 'Primary button'],
                      ['showSecondaryCta', 'Secondary button'],
                      ['showRating', 'Rating'],
                      ['showFeaturePill', 'Feature pill'],
                      ['showCraftsmanship', 'Craftsmanship'],
                      ['showHangingTag', 'Hanging tag'],
                      ['showAtelierCard', 'Atelier card'],
                      ['showSliderControls', 'Slider controls']
                    ] as const).map(([field, label]) => (
                      <label key={field} className="flex items-center gap-2 text-[11px] font-semibold text-stone-700">
                        <input
                          type="checkbox"
                          checked={currentSlide[field] !== false}
                          onChange={e => handleUpdateCurrentSlide(field, e.target.checked)}
                          className="w-4 h-4 accent-[#C5A059]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Top Pill Season / Capsule Badge
                    </label>
                    <input
                      type="text"
                      value={currentSlide.badge}
                      onChange={e => handleUpdateCurrentSlide('badge', e.target.value)}
                      placeholder="e.g. SPRING / SUMMER 2026 • ATELIER RESORT"
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Fabric / Origin Feature Pill
                    </label>
                    <input
                      type="text"
                      value={currentSlide.featurePill}
                      onChange={e => handleUpdateCurrentSlide('featurePill', e.target.value)}
                      placeholder="e.g. 100% Certified European Flax Linen"
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Headline (Line 1 White)
                    </label>
                    <input
                      type="text"
                      value={currentSlide.titleLine1}
                      onChange={e => handleUpdateCurrentSlide('titleLine1', e.target.value)}
                      placeholder="e.g. TIMELESS STYLE."
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C5A059] mb-1">
                      Headline (Line 2 Gold Highlight)
                    </label>
                    <input
                      type="text"
                      value={currentSlide.titleHighlight}
                      onChange={e => handleUpdateCurrentSlide('titleHighlight', e.target.value)}
                      placeholder="e.g. PREMIUM YOU."
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-bold text-amber-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Slide Editorial Description Subtext
                  </label>
                  <textarea
                    rows={2}
                    value={currentSlide.subtext}
                    onChange={e => handleUpdateCurrentSlide('subtext', e.target.value)}
                    className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-medium"
                  />
                </div>

                {/* Floating Capsule Section */}
                <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E6DFC5] space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059] block">
                    Floating Garment Preview Tag (Bottom Right of Hero)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Garment Name</label>
                      <input
                        type="text"
                        value={currentSlide.garmentName}
                        onChange={e => handleUpdateCurrentSlide('garmentName', e.target.value)}
                        placeholder="Linen Camp Collar Shirt"
                        className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Price Tag</label>
                      <input
                        type="text"
                        value={currentSlide.garmentPrice}
                        onChange={e => handleUpdateCurrentSlide('garmentPrice', e.target.value)}
                        placeholder="₹1,799"
                        className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg text-xs font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 mb-1">Tag (e.g. TRENDING)</label>
                      <input
                        type="text"
                        value={currentSlide.garmentTag}
                        onChange={e => handleUpdateCurrentSlide('garmentTag', e.target.value)}
                        placeholder="TRENDING NOW"
                        className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {([
                      ['garmentSub', 'Garment subtitle'],
                      ['garmentStockText', 'Stock label'],
                      ['garmentFabricText', 'Fabric label'],
                      ['garmentFinishText', 'Finish label'],
                      ['garmentPriceLabel', 'Price label']
                    ] as const).map(([field, label]) => (
                      <div key={field}>
                        <label className="block text-[10px] font-bold text-stone-600 mb-1">{label}</label>
                        <input
                          type="text"
                          value={currentSlide[field] || ''}
                          onChange={e => handleUpdateCurrentSlide(field, e.target.value)}
                          className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg text-xs"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {([
                      ['ratingText', 'Rating text'],
                      ['ratingCountText', 'Rating count'],
                      ['craftsmanshipText', 'Craftsmanship text'],
                      ['hangingTagText', 'Hanging tag text']
                    ] as const).map(([field, label]) => (
                      <div key={field}>
                        <label className="block text-[10px] font-bold text-stone-600 mb-1">{label}</label>
                        <input
                          type="text"
                          value={currentSlide[field] || ''}
                          onChange={e => handleUpdateCurrentSlide(field, e.target.value)}
                          className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Primary CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={currentSlide.primaryCtaText}
                      onChange={e => handleUpdateCurrentSlide('primaryCtaText', e.target.value)}
                      placeholder="SHOP MEN"
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Secondary CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={currentSlide.secondaryCtaText}
                      onChange={e => handleUpdateCurrentSlide('secondaryCtaText', e.target.value)}
                      placeholder="SHOP WOMEN"
                      className="w-full p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Global autoplay speed */}
          <div className="bg-white p-5 rounded-2xl border border-[#E6DFC5] shadow-sm">
            <label className="block text-xs font-bold text-stone-800 mb-2">
              Hero Slider Autoplay Speed (milliseconds)
            </label>
            <input
              type="number"
              min="2000"
              max="15000"
              step="500"
              value={heroSliderSpeedMs}
              onChange={e => setHeroSliderSpeedMs(e.target.value)}
              className="w-full sm:w-64 p-2.5 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs"
            />
            <p className="text-[10px] text-stone-500 mt-1">Lower value = faster slides. Allowed range: 2000–15000 ms.</p>
          </div>

          {/* Bottom Save Bar */}
          <div className="bg-white p-4 rounded-2xl border border-[#E6DFC5] shadow-sm flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs text-stone-500">
              <Sparkles className="w-4 h-4 text-[#C5A059]" />
              <span>Changes take effect immediately across all storefront visitor sessions.</span>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-[#141414] hover:bg-[#C5A059] text-white hover:text-stone-950 px-8 py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors shadow-md flex items-center space-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Updating Storefront...' : 'Save Hero Slider Live'}</span>
            </button>
          </div>

        </form>
      )}

      {/* SHOP BY OCCASION TAB */}
      {activeTab === 'occasions' && (
        <form onSubmit={handleSaveAll} className="space-y-5">
          <div className="bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-sm space-y-4">
            <div className="border-b border-[#E6DFC5] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-lg text-stone-900">
                  Shop by Occasion Cards (Festive, Daily, Office, Party)
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Upload custom images, tags, and category filters for the 4 "Shop by Occasion" cards on the homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOccasionCards(DEFAULT_OCCASION_CARDS)}
                className="px-3 py-1.5 rounded-lg border border-[#E6DFC5] text-xs font-bold text-stone-600 hover:bg-[#FAF7F2]"
              >
                Reset to Product Defaults
              </button>
            </div>

            {occasionMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-bold ${
                  occasionMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {occasionMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {occasionCards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="p-4 rounded-2xl border border-[#E6DFC5] bg-[#FAF7F2]/60 space-y-3"
                >
                  <div className="flex items-start gap-4">
                    {/* 3:4 Image Preview */}
                    <div className="w-24 aspect-[3/4] rounded-xl overflow-hidden bg-stone-200 border border-[#E6DFC5] shrink-0 flex items-center justify-center">
                      {card.image ? (
                        <img
                          src={card.image}
                          alt={card.title}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="text-[10px] text-stone-500 text-center px-2 font-semibold">
                          Auto Product Image
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2 text-xs">
                      <div>
                        <label className="block font-bold text-stone-700 mb-1">Card Title</label>
                        <input
                          type="text"
                          value={card.title}
                          onChange={(e) =>
                            setOccasionCards((prev) =>
                              prev.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                            )
                          }
                          className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-stone-700 mb-1">Top Badge Tag</label>
                        <input
                          type="text"
                          value={card.tag}
                          onChange={(e) =>
                            setOccasionCards((prev) =>
                              prev.map((c, i) => (i === idx ? { ...c, tag: e.target.value } : c))
                            )
                          }
                          className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-stone-700 mb-1">
                          Target Category Filter
                        </label>
                        <input
                          type="text"
                          value={card.query}
                          onChange={(e) =>
                            setOccasionCards((prev) =>
                              prev.map((c, i) => (i === idx ? { ...c, query: e.target.value } : c))
                            )
                          }
                          className="w-full p-2 bg-white border border-[#E6DFC5] rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Upload / Image URL */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-xs pt-1">
                    <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-[#141414] hover:bg-[#C5A059] text-white hover:text-stone-950 font-bold text-center transition-colors shrink-0">
                      {uploadingOccasionIdx === idx ? 'Uploading...' : 'Upload Image'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={uploadingOccasionIdx === idx}
                        onChange={(e) => handleOccasionImageUpload(idx, e.target.files?.[0])}
                      />
                    </label>
                    <input
                      type="text"
                      value={card.image}
                      onChange={(e) =>
                        setOccasionCards((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, image: e.target.value } : c))
                        )
                      }
                      placeholder="Or paste /images/... URL (leave blank for auto)"
                      className="flex-1 p-2 bg-white border border-[#E6DFC5] rounded-lg text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E6DFC5] shadow-sm flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs text-stone-500">
              <Sparkles className="w-4 h-4 text-[#C5A059]" />
              <span>Saves to backend /api/settings and updates homepage immediately.</span>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#141414] hover:bg-[#C5A059] text-white hover:text-stone-950 px-8 py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors shadow-md flex items-center space-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Shop by Occasion Live'}</span>
            </button>
          </div>
        </form>
      )}

      {/* STORE & BRAND TAB */}
      {activeTab === 'store' && (
        <form onSubmit={handleSaveAll} className="max-w-2xl bg-white p-6 md:p-8 rounded-2xl border border-[#E6DFC5] space-y-5 shadow-sm text-xs">
          <div className="border-b border-[#E6DFC5] pb-4">
            <h3 className="font-bold text-lg text-stone-900">Header Announcement & Concierge Settings</h3>
            <p className="text-stone-500 mt-0.5">Control global storefront notices and contact numbers.</p>
          </div>

          <div>
            <label className="block font-bold mb-1 text-stone-900">Top Header Announcement Bar Text</label>
            <input
              type="text"
              value={announcement}
              onChange={e => setAnnouncement(e.target.value)}
              className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl font-medium"
              required
            />
          </div>

          <div>
            <label className="block font-bold mb-1 text-stone-900">Free Shipping Minimum Amount (₹)</label>
            <input
              type="number"
              value={freeShippingThreshold}
              onChange={e => setFreeShippingThreshold(e.target.value)}
              className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl font-medium"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1 text-stone-900">Concierge Email</label>
              <input
                type="email"
                value={storeEmail}
                onChange={e => setStoreEmail(e.target.value)}
                className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-stone-900">Concierge WhatsApp Phone</label>
              <input
                type="text"
                value={storePhone}
                onChange={e => setStorePhone(e.target.value)}
                className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl font-medium"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center space-x-2 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={enableCod}
                onChange={e => setEnableCod(e.target.checked)}
                className="w-4 h-4 text-[#C5A059] rounded focus:ring-[#C5A059]"
              />
              <span className="font-bold text-stone-900">Enable Cash on Delivery (COD) Option</span>
            </label>
          </div>

          <div className="border-t border-[#E6DFC5] pt-5 space-y-4">
            <h3 className="font-bold text-lg text-stone-900">Payment Pricing</h3>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prepaidDiscountEnabled}
                onChange={e => setPrepaidDiscountEnabled(e.target.checked)}
              />
              <span className="font-bold">Enable prepaid payment discount</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1">Discount type</label>
                <select
                  value={prepaidDiscountType}
                  onChange={e => setPrepaidDiscountType(e.target.value as 'fixed' | 'percentage')}
                  disabled={!prepaidDiscountEnabled}
                  className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl"
                >
                  <option value="fixed">Fixed amount (₹)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">
                  {prepaidDiscountType === 'percentage' ? 'Prepaid discount (%)' : 'Prepaid discount (₹)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max={prepaidDiscountType === 'percentage' ? 100 : undefined}
                  value={prepaidDiscount}
                  onChange={e => setPrepaidDiscount(e.target.value)}
                  disabled={!prepaidDiscountEnabled}
                  className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl"
                  required
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={codSurchargeEnabled}
                onChange={e => setCodSurchargeEnabled(e.target.checked)}
              />
              <span className="font-bold">Enable additional COD fee</span>
            </label>

            <div>
              <label className="block font-bold mb-1">COD fee (₹)</label>
              <input
                type="number"
                min="0"
                value={codSurcharge}
                onChange={e => setCodSurcharge(e.target.value)}
                disabled={!codSurchargeEnabled}
                className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl"
                required
              />
            </div>
            <p className="text-stone-500">
              These settings control the checkout price breakdown. Final order pricing is calculated by the backend.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-[#141414] hover:bg-[#C5A059] text-white hover:text-stone-950 px-8 py-3 rounded-xl font-bold uppercase tracking-wider transition-colors shadow-md flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings Live'}</span>
          </button>
        </form>
      )}

      {/* SHIPROCKET LOGISTICS API TAB */}
      {activeTab === 'shiprocket' && (
        <div className="space-y-6">
          
          {/* Live Status & Overview Banner */}
          <div className="bg-[#141414] text-white p-6 rounded-2xl border border-white/5 shadow-xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#C5A059] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    SHIPROCKET REST API v2
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    API Connected
                  </span>
                </div>
                <h3 className="font-sans text-xl font-extrabold text-white mt-1">
                  Automated Courier & Dispatch Command
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Direct live integration for automated shipment creation, AWB generation, shipping labels, and real-time tracking.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestShiprocketConnection}
                  disabled={testingSr}
                  className="px-4 py-2.5 bg-white/10 hover:bg-[#C5A059] text-white hover:text-stone-950 font-bold text-xs rounded-xl transition-all border border-white/10 flex items-center space-x-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingSr ? 'animate-spin' : ''}`} />
                  <span>{testingSr ? 'Testing...' : 'Test API Live'}</span>
                </button>

                <a
                  href="https://app.shiprocket.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B08D46] text-stone-950 font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
                >
                  <span>Shiprocket Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Account Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Registered Account</p>
                <p className="text-xs font-bold text-white mt-0.5 truncate">{srEmail}</p>
                <p className="text-[10px] text-[#C5A059]">{srStatus?.companyName || 'sujal enterprises'}</p>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Custom Channel</p>
                <p className="text-xs font-bold text-white mt-0.5">{srStatus?.channelName || 'brivoo (CUSTOM)'}</p>
                <p className="text-[10px] text-gray-400 font-mono">ID: {srChannelId}</p>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Wallet Balance</p>
                <p className="text-lg font-bold text-white mt-0.5">₹{srStatus?.walletBalance !== undefined ? srStatus.walletBalance.toFixed(2) : '0.00'}</p>
                <span className="text-[9px] text-amber-400 font-semibold">Min ₹100 for live AWBs</span>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Primary Pickup Hub</p>
                <p className="text-xs font-bold text-white mt-0.5 truncate">{srPickupLocation}</p>
                <p className="text-[10px] text-emerald-400 font-semibold">Pincode: 400050 (Mumbai)</p>
              </div>
            </div>
          </div>

          {/* Alert / Status Message */}
          {srMsg && (
            <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between border ${
              srMsg.type === 'success' 
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}>
              <div className="flex items-center space-x-2">
                {srMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                )}
                <span>{srMsg.text}</span>
              </div>
            </div>
          )}

          {/* Wallet Balance Notification */}
          {(srStatus?.walletBalance === 0 || srStatus?.walletBalance === undefined) && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-stone-900">Shiprocket Wallet Recharge Recommended</h4>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Orders will sync and shipments will be created in Shiprocket automatically. However, Shiprocket requires a minimum wallet balance of ₹100 before assigning live carrier AWBs (BlueDart, Delhivery, DTDC, Shadowfax).
                  </p>
                </div>
              </div>
              <a
                href="https://app.shiprocket.in/billing/wallet-recharge"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs whitespace-nowrap transition-colors flex items-center gap-1.5 self-end sm:self-auto"
              >
                <span>Recharge Wallet</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Configuration Form */}
          <form onSubmit={handleSaveShiprocket} className="bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-xs space-y-5">
            <div className="border-b border-[#E6DFC5] pb-4">
              <h3 className="font-bold text-base text-stone-900">API Credentials & Channel Configuration</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Authentication tokens are refreshed and cached automatically for optimal dispatch speed.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1 text-stone-900">Shiprocket Account Email</label>
                <input
                  type="email"
                  value={srEmail}
                  onChange={e => setSrEmail(e.target.value)}
                  className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 text-stone-900">Shiprocket Password</label>
                <div className="relative">
                  <input
                    type={showSrPassword ? "text" : "password"}
                    value={srPassword}
                    onChange={e => setSrPassword(e.target.value)}
                    className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-mono focus:outline-none focus:border-[#C5A059] pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSrPassword(!showSrPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-stone-700"
                  >
                    {showSrPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1 text-stone-900">Custom Channel ID</label>
                <input
                  type="text"
                  value={srChannelId}
                  onChange={e => setSrChannelId(e.target.value)}
                  className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-mono focus:outline-none focus:border-[#C5A059]"
                  placeholder="8083356"
                  required
                />
                <p className="text-[10px] text-stone-500 mt-1">
                  Active Channel: <strong>brivoo (CUSTOM)</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 text-stone-900">Default Warehouse Pickup Location</label>
                <input
                  type="text"
                  value={srPickupLocation}
                  onChange={e => setSrPickupLocation(e.target.value)}
                  className="w-full p-3 bg-[#FAF7F2] border border-[#E6DFC5] rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                  placeholder="BRIVOO Atelier Mumbai"
                  required
                />
                <p className="text-[10px] text-stone-500 mt-1">
                  Must match the pickup warehouse name registered on Shiprocket.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center space-x-2.5 cursor-pointer bg-[#FAF7F2] p-3.5 rounded-xl border border-[#E6DFC5]">
                <input
                  type="checkbox"
                  checked={autoPushToShiprocket}
                  onChange={e => setAutoPushToShiprocket(e.target.checked)}
                  className="w-4 h-4 text-[#C5A059] rounded focus:ring-[#C5A059]"
                />
                <div>
                  <span className="font-bold text-xs text-stone-900">Auto-push Customer Orders to Shiprocket</span>
                  <p className="text-[10px] text-stone-500">
                    When enabled, orders placed on checkout will automatically be registered as adhoc shipments in Shiprocket.
                  </p>
                </div>
              </label>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#141414] hover:bg-[#C5A059] text-white hover:text-stone-950 px-8 py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors shadow-md flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Shiprocket Config Live'}</span>
              </button>

              <button
                type="button"
                onClick={handleTestShiprocketConnection}
                disabled={testingSr}
                className="bg-[#FAF7F2] border border-[#E6DFC5] hover:bg-stone-200 text-stone-800 px-6 py-3 rounded-xl font-bold text-xs transition-colors flex items-center space-x-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingSr ? 'animate-spin' : ''}`} />
                <span>Test Connection</span>
              </button>
            </div>
          </form>

          {/* Configured Pickup Locations Dossier */}
          <div className="bg-white p-6 rounded-2xl border border-[#E6DFC5] shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-stone-900">Registered Pickup Hubs ({srStatus?.pickupLocations?.length || 1})</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Courier pickups are scheduled from these registered fulfillment centers.
                </p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[10px] font-bold">
                Primary Active
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(srStatus?.pickupLocations && srStatus.pickupLocations.length > 0 ? srStatus.pickupLocations : [
                {
                  id: 123520629,
                  name: "BRIVOO Atelier Mumbai",
                  address: "Plot 42, Luxury Fashion Boulevard, Bandra West",
                  city: "Mumbai",
                  state: "Maharashtra",
                  pin_code: "400050",
                  phone: "9820012345",
                  isPrimary: true
                }
              ]).map((loc, idx) => (
                <div key={loc.id || idx} className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E6DFC5] space-y-1.5 text-xs">
                  <div className="flex justify-between items-start">
                    <p className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#C5A059]" />
                      {loc.name}
                    </p>
                    {loc.isPrimary && (
                      <span className="px-2 py-0.5 bg-[#C5A059] text-stone-950 rounded-full font-bold text-[9px]">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-stone-600">{loc.address}</p>
                  <p className="text-stone-700 font-semibold">{loc.city}, {loc.state} - {loc.pin_code}</p>
                  <p className="text-stone-500 text-[11px] font-mono">Contact: {loc.phone}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
