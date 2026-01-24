import { useState } from 'react';
import { X, CreditCard } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { MPesaIcon, MixxByYasIcon, AirtelMoneyIcon, HaloPesaIcon } from '@/app/components/payment-icons';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  predictionId: number;
  categoryName?: string;
  categoryPredictions?: Array<{
    teams: string;
    odds: string;
    predictionType: string;
    matchTime: string;
  }>;
}

const paymentMethods = [
  { id: 'mpesa', name: 'M-Pesa', icon: MPesaIcon },
  { id: 'mixxbyyas', name: 'Mixx by Yas', icon: MixxByYasIcon },
  { id: 'airtelmoney', name: 'Airtel Money', icon: AirtelMoneyIcon },
  { id: 'halopesa', name: 'HaloPesa', icon: HaloPesaIcon },
];

export function PaymentModal({ isOpen, onClose, predictionId, categoryName, categoryPredictions = [] }: PaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState('');

  if (!isOpen) return null;

  const handlePayment = () => {
    if (!selectedMethod || !phoneNumber) return;
    
    // Calculate total odds
    const totalOdds = categoryPredictions.length > 0 
      ? categoryPredictions.reduce((acc, pred) => acc * parseFloat(pred.odds), 1).toFixed(2)
      : '0.00';
    
    // Save purchase record
    const purchaseRecord = {
      id: Date.now().toString(),
      predictionId,
      category: categoryName || 'Unknown',
      amount: 2000,
      method: selectedMethod,
      phone: phoneNumber,
      timestamp: new Date().toISOString(),
      predictions: categoryPredictions,
      totalOdds,
      predictionsCount: categoryPredictions.length
    };
    
    // Store in localStorage
    const existingPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    existingPurchases.push(purchaseRecord);
    localStorage.setItem('purchases', JSON.stringify(existingPurchases));
    
    // TODO: Integrate with payment gateway service
    // This will be connected to the payment provider APIs
    console.log('Payment initiated:', purchaseRecord);
    
    // Send SMS with team details
    if (categoryName && categoryPredictions.length > 0) {
      let smsMessage = `🎯 OddsBora - ${categoryName} Unlocked!\n\n`;
      smsMessage += `You have successfully purchased access to ${categoryPredictions.length} premium prediction${categoryPredictions.length > 1 ? 's' : ''}.\n\n`;
      smsMessage += `📋 PREDICTIONS:\n`;
      smsMessage += `${'='.repeat(40)}\n\n`;
      
      categoryPredictions.forEach((pred, index) => {
        smsMessage += `${index + 1}. ${pred.teams}\n`;
        smsMessage += `   ⚽ Tip: ${pred.predictionType}\n`;
        smsMessage += `   💰 Odds: ${pred.odds}\n`;
        smsMessage += `   ⏰ Time: ${pred.matchTime}\n`;
        if (index < categoryPredictions.length - 1) {
          smsMessage += `\n`;
        }
      });
      
      smsMessage += `\n${'='.repeat(40)}\n`;
      smsMessage += `📊 Total Accumulator Odds: ${totalOdds}x\n\n`;
      smsMessage += `Good luck! 🍀\n`;
      smsMessage += `- OddsBora Team`;
      
      // Simulate SMS sending (In production, this would call a real SMS API)
      console.log('SMS sent to:', phoneNumber);
      console.log('SMS content:', smsMessage);
      
      // Show SMS in alert for demo purposes
      setTimeout(() => {
        alert(`📱 SMS Sent to ${phoneNumber}\n\n${smsMessage}`);
      }, 500);
    }
    
    // For now, show success message
    alert('Payment successful! Check your SMS for prediction details.');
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
          className="bg-gray-900 w-full max-w-md rounded-t-2xl p-4 animate-slide-up"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-green-500" />
              <h2 className="text-lg font-bold text-white">Unlock Category</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Price */}
          <div className="bg-green-600 rounded-lg p-2 mb-4 text-center">
            <p className="text-white text-xs mb-1">Category Access Fee</p>
            <p className="text-white text-xl font-bold">TSh 2,000</p>
          </div>

          {/* Payment Methods */}
          <div className="space-y-2 mb-4">
            <label className="text-white font-semibold text-xs">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-2">
              {paymentMethods.map((method) => {
                const IconComponent = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`p-2 rounded-lg border-2 transition ${
                      selectedMethod === method.id
                        ? 'border-green-500 bg-green-900/30'
                        : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex justify-center mb-1">
                      <IconComponent className="w-12 h-12" />
                    </div>
                    <p className="text-white text-xs font-semibold">{method.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Phone Number Input */}
          {selectedMethod && (
            <div className="mb-4">
              <label className="text-white font-semibold text-xs mb-1 block">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="Enter phone number (e.g., 0712345678)"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-gray-800 text-white text-sm border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-green-500"
              />
              <p className="text-gray-400 text-xs mt-1">
                You'll receive a payment prompt on your phone
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-700 text-white hover:bg-gray-800 text-sm py-2"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePayment}
              disabled={!selectedMethod || !phoneNumber}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Pay Now
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}