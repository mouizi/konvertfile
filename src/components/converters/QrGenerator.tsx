import React, { useEffect, useState } from 'react';
import { Download, Image as ImageIcon, X } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

type Mode = 'url' | 'wifi' | 'whatsapp';
type DotStyle = 'square' | 'rounded' | 'dots';

const TXT: Record<Lang, {
  tabUrl: string;
  tabWifi: string;
  tabWa: string;
  urlLabel: string;
  ssidLabel: string;
  passLabel: string;
  waLabel: string;
  waMsgLabel: string;
  styleLabel: string;
  colorLabel: string;
  logoLabel: string;
  addLogo: string;
  dlPng: string;
  dlSvg: string;
  permanent: string;
}> = {
  en: {
    tabUrl: 'URL / Text',
    tabWifi: 'Wi-Fi',
    tabWa: 'WhatsApp',
    urlLabel: 'Website URL or text',
    ssidLabel: 'Wi-Fi Network Name (SSID)',
    passLabel: 'Wi-Fi Password',
    waLabel: 'Phone number (with country code, e.g. 212600000000)',
    waMsgLabel: 'Pre-filled message (optional)',
    styleLabel: 'Style',
    colorLabel: 'Color',
    logoLabel: 'Center Logo',
    addLogo: 'Add logo',
    dlPng: 'Download PNG (1024px)',
    dlSvg: 'Download SVG',
    permanent: 'Static QR code — never expires, no tracking',
  },
  fr: {
    tabUrl: 'Lien / Texte',
    tabWifi: 'Wi-Fi',
    tabWa: 'WhatsApp',
    urlLabel: 'Lien URL ou texte',
    ssidLabel: 'Nom du réseau Wi-Fi (SSID)',
    passLabel: 'Mot de passe Wi-Fi',
    waLabel: 'Numéro (avec indicatif, ex: 212600000000)',
    waMsgLabel: 'Message pré-rempli (optionnel)',
    styleLabel: 'Style',
    colorLabel: 'Couleur',
    logoLabel: 'Logo au centre',
    addLogo: 'Ajouter un logo',
    dlPng: 'Télécharger PNG',
    dlSvg: 'Télécharger SVG',
    permanent: 'QR statique permanent — n’expire jamais',
  },
  ar: {
    tabUrl: 'رابط / نص',
    tabWifi: 'واي فاي',
    tabWa: 'واتساب',
    urlLabel: 'الرابط أو النص',
    ssidLabel: 'اسم شبكة الواي فاي (SSID)',
    passLabel: 'كلمة سر الواي فاي',
    waLabel: 'رقم الهاتف مع رمز الدولة (مثال: 212600000000)',
    waMsgLabel: 'رسالة جاهزة (اختياري)',
    styleLabel: 'الشكل',
    colorLabel: 'اللون',
    logoLabel: 'شعار في الوسط',
    addLogo: 'إضافة شعار',
    dlPng: 'تنزيل PNG',
    dlSvg: 'تنزيل SVG',
    permanent: 'رمز QR ثابت ودائم — لا تنتهي صلاحيته أبداً',
  },
  ru: {
    tabUrl: 'Ссылка / Текст',
    tabWifi: 'Wi-Fi',
    tabWa: 'WhatsApp',
    urlLabel: 'Ссылка или текст',
    ssidLabel: 'Имя сети Wi-Fi (SSID)',
    passLabel: 'Пароль от Wi-Fi',
    waLabel: 'Номер телефона (напр. 79001234567)',
    waMsgLabel: 'Текст сообщения (необязательно)',
    styleLabel: 'Стиль',
    colorLabel: 'Цвет',
    logoLabel: 'Логотип в центре',
    addLogo: 'Добавить лого',
    dlPng: 'Скачать PNG',
    dlSvg: 'Скачать SVG',
    permanent: 'Статический QR-код — работает вечно, без срока действия',
  },
};

export default function QrGenerator({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [mode, setMode] = useState<Mode>('url');
  const [urlText, setUrlText] = useState('https://konvertfile.com');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [waPhone, setWaPhone] = useState('');
  const [waMsg, setWaMsg] = useState('');

  const [dotStyle, setDotStyle] = useState<DotStyle>('rounded');
  const [fgColor, setFgColor] = useState('#18181B');
  const [logoUrl, setLogoUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');

  let qrPayload = urlText.trim() || 'https://konvertfile.com';
  if (mode === 'wifi') {
    const s = wifiSsid.replace(/[\\;,:"]/g, '\\$&');
    const p = wifiPass.replace(/[\\;,:"]/g, '\\$&');
    qrPayload = `WIFI:T:${wifiPass ? 'WPA' : 'nopass'};S:${s || 'MyWiFi'};P:${p};;`;
  } else if (mode === 'whatsapp') {
    const digits = waPhone.replace(/\D/g, '') || '212600000000';
    const msgParam = waMsg.trim() ? `?text=${encodeURIComponent(waMsg.trim())}` : '';
    qrPayload = `https://wa.me/${digits}${msgParam}`;
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { QRCodeStyling } = await import('@liquid-js/qr-code-styling');
        const qr = new QRCodeStyling({
          width: 280,
          height: 280,
          data: qrPayload,
          image: logoUrl || undefined,
          dotsOptions: { color: fgColor, type: dotStyle },
          cornersSquareOptions: {
            color: fgColor,
            type: dotStyle === 'dots' ? 'dot' : dotStyle === 'rounded' ? 'extra-rounded' : 'square',
          },
          cornersDotOptions: { color: fgColor, type: dotStyle === 'dots' ? 'dot' : 'square' },
          backgroundOptions: { color: '#FFFFFF', margin: 2 },
          imageOptions: { margin: 4, imageSize: 0.35 },
          qrOptions: { errorCorrectionLevel: logoUrl ? 'H' : 'M' },
        });
        const svg = await qr.serialize();
        if (active) setSvgMarkup(svg);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [qrPayload, dotStyle, fgColor, logoUrl]);

  async function onPickLogo(files: FileList | null) {
    if (!files || !files[0]) return;
    const bmp = await createImageBitmap(files[0]);
    const canvas = document.createElement('canvas');
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    canvas.getContext('2d')!.drawImage(bmp, 0, 0);
    setLogoUrl(canvas.toDataURL('image/png'));
  }

  function downloadSvg() {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'konvertfile-qr.svg';
    a.click();
  }

  function downloadPng() {
    if (!svgMarkup) return;
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1024, 1024);
      ctx.drawImage(img, 0, 0, 1024, 1024);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'konvertfile-qr.png';
        a.click();
      }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
  }

  return (
    <ToolFrame engineLabel="qr-generator.local" accent="orange" lang={lang}>
      <div className="grid md:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          {/* Type tabs */}
          <div className="inline-flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80 text-xs font-medium">
            {([
              ['url', t.tabUrl],
              ['wifi', t.tabWifi],
              ['whatsapp', t.tabWa],
            ] as const).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-md cursor-pointer transition ${
                  mode === m ? 'bg-orange-600 text-white' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'url' && (
            <div>
              <label className="block text-xs font-medium text-zinc-600 mb-1.5">{t.urlLabel}</label>
              <textarea
                rows={3}
                value={urlText}
                onChange={(e) => setUrlText(e.target.value)}
                className="w-full p-3 text-base sm:text-sm border border-zinc-300 rounded-xl focus:outline-none focus:border-orange-500"
              />
            </div>
          )}

          {mode === 'wifi' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">{t.ssidLabel}</label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="Home_WiFi"
                  className="w-full px-3 py-2 text-base sm:text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">{t.passLabel}</label>
                <input
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-base sm:text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          )}

          {mode === 'whatsapp' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">{t.waLabel}</label>
                <input
                  type="text"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="212600000000"
                  className="w-full px-3 py-2 text-base sm:text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">{t.waMsgLabel}</label>
                <input
                  type="text"
                  value={waMsg}
                  onChange={(e) => setWaMsg(e.target.value)}
                  placeholder="Salam!"
                  className="w-full px-3 py-2 text-base sm:text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          )}

          {/* Style & Color */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-zinc-100">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">{t.styleLabel}:</span>
              {(['square', 'rounded', 'dots'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setDotStyle(s)}
                  className={`px-2.5 py-1 text-xs rounded-md border cursor-pointer capitalize ${
                    dotStyle === s ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-zinc-500 me-1">{t.colorLabel}:</span>
              {['#18181B', '#EA580C', '#1D4ED8', '#059669'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFgColor(c)}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    fgColor === c ? 'ring-2 ring-offset-1 ring-zinc-900' : 'border-zinc-300'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Center Logo */}
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-lg cursor-pointer">
              <ImageIcon className="w-3.5 h-3.5" />
              {t.addLogo}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onPickLogo(e.target.files)} />
            </label>
            {logoUrl && (
              <button
                type="button"
                onClick={() => setLogoUrl('')}
                className="inline-flex items-center gap-1 text-xs text-rose-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Remove
              </button>
            )}
          </div>
        </div>

        {/* Live QR Preview + Downloads */}
        <div className="flex flex-col items-center bg-zinc-50 border border-zinc-200 rounded-xl p-5 space-y-4">
          <div
            className="w-56 h-56 bg-white p-3 rounded-xl border border-zinc-200 shadow-xs flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
          <p className="text-[11px] text-emerald-700 font-medium text-center">{t.permanent}</p>
          <div className="flex flex-wrap justify-center gap-2 w-full">
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium rounded-lg cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5" />
              {t.dlPng}
            </button>
            <button
              type="button"
              onClick={downloadSvg}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-lg cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5" />
              {t.dlSvg}
            </button>
          </div>
        </div>
      </div>
    </ToolFrame>
  );
}