import { useState } from 'react';
import { X, CreditCard } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  predictionId: number;
}

const paymentMethods = [
  { id: 'mpesa', name: 'M-Pesa', logo: '📱' },
  { id: 'tigopesa', name: 'Tigo Pesa', logo: '📱' },
  { id: 'airtelmoney', name: 'Airtel Money', logo: '📱' },
  { id: 'halopesa', name: 'HaloPesa', logo: '📱' },
];

export function PaymentModal({ isOpen, onClose, predictionId }: PaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState('');

  if (!isOpen) return null;

  const handlePayment = () => {
    try {
      const purchasesKey = 'purchases';
      const existing = JSON.parse(localStorage.getItem(purchasesKey) || '[]');
      const record = {
        id: Date.now().toString(),
        predictionId,
        amount: 2000,
        method: selectedMethod,
        phone: phoneNumber,
        timestamp: new Date().toISOString(),
      };
      const updated = [record, ...existing];
      localStorage.setItem(purchasesKey, JSON.stringify(updated));
      try { window.dispatchEvent(new Event('purchasesUpdated')); } catch {}
      alert(`Payment initiated via ${selectedMethod} for prediction #${predictionId}`);
    } catch {}
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
        onClick={onClose}
      >
        {/* Modal */}
        <div
          className="bg-gray-900 w-full max-w-md rounded-t-2xl p-6 animate-slide-up"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-green-500" />
              <h2 className="text-xl font-bold text-white">Unlock Category</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Price */}
          <div className="bg-green-600 rounded-lg p-4 mb-6 text-center">
            <p className="text-white text-sm mb-1">Category Access Fee</p>
            <p className="text-white text-3xl font-bold">TSh 2,000</p>
            <p className="text-green-100 text-xs mt-1">Get access to all predictions in this category</p>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3 mb-6">
            <label className="text-white font-semibold text-sm">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`p-4 rounded-lg border-2 transition ${
                    selectedMethod === method.id
                      ? 'border-green-500 bg-green-900/30'
                      : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                  }`}
                >
                  <div className="text-3xl mb-2">{method.logo}</div>
                  <p className="text-white text-sm font-semibold">{method.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Phone Number Input */}
          {selectedMethod && (
            <div className="mb-6">
              <label className="text-white font-semibold text-sm mb-2 block">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-green-500"
              />
              <p className="text-gray-400 text-xs mt-2">
                You will receive a payment prompt on your phone
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-700 text-white hover:bg-gray-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePayment}
              disabled={!selectedMethod || !phoneNumber}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Pay Now
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}