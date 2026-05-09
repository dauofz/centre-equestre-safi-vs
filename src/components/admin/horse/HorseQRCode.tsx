import React from 'react';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, X, Download } from 'lucide-react';
import { Horse } from '../../../types';
import { Button } from '../../ui/Button';

interface HorseQRCodeProps {
  horse: Horse;
  onClose: () => void;
}

export const HorseQRCode: React.FC<HorseQRCodeProps> = ({ horse, onClose }) => {
  const { t } = useTranslation();
  
  // URL that will be encoded in the QR code
  // In a real app, this would point to the horse's public or auth-protected detail page
  const horseUrl = `${window.location.origin}?tab=horses&id=${horse.id || horse.uid}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const svg = document.getElementById('horse-qr');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_${horse.name}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="flex flex-col items-center gap-8 p-8 bg-white rounded-[40px] shadow-2xl border border-olive/5 max-w-sm mx-auto">
      <div className="text-center space-y-2">
        <h3 className="text-2xl font-serif italic text-olive">{horse.name}</h3>
        <p className="text-[10px] font-black uppercase tracking-widest text-olive/40">Code d'accès rapide au box</p>
      </div>

      <div className="p-6 bg-gold/5 rounded-[32px] border-4 border-gold/20 shadow-inner print:shadow-none print:border-olive">
        <QRCodeSVG 
          id="horse-qr"
          value={horseUrl} 
          size={200}
          level="H"
          includeMargin={true}
          imageSettings={{
            src: "https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6",
            x: undefined,
            y: undefined,
            height: 40,
            width: 40,
            excavate: true,
          }}
        />
      </div>

      <div className="flex gap-3 w-full print:hidden">
        <Button onClick={handlePrint} variant="outline" className="flex-1 py-4 text-[10px] uppercase font-black tracking-widest">
          <Printer className="w-4 h-4 mr-2" /> Imprimer
        </Button>
        <Button onClick={handleDownload} variant="outline" className="flex-1 py-4 text-[10px] uppercase font-black tracking-widest">
          <Download className="w-4 h-4 mr-2" /> PNG
        </Button>
      </div>

      <p className="text-[9px] text-olive/30 italic text-center leading-relaxed px-4">
        Scannez ce code pour accéder instantanément aux rations, soins et alertes de {horse.name}.
      </p>
    </div>
  );
};
