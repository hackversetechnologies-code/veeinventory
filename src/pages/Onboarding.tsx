import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Package,
  Sparkles,
  Check,
  ChevronRight,
  ChevronLeft,
  Store,
  Factory,
  Warehouse,
  Utensils,
  Stethoscope,
  Laptop,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const INDUSTRIES = [
  { id: 'retail', name: 'Retail', icon: Store },
  { id: 'manufacturing', name: 'Manufacturing', icon: Factory },
  { id: 'warehouse', name: 'Warehouse', icon: Warehouse },
  { id: 'food', name: 'Food & Beverage', icon: Utensils },
  { id: 'healthcare', name: 'Healthcare', icon: Stethoscope },
  { id: 'technology', name: 'Technology', icon: Laptop },
];

const DEFAULT_CATEGORIES: Record<string, string[]> = {
  retail: ['Electronics', 'Clothing', 'Home & Garden', 'Sports', 'Toys'],
  manufacturing: ['Raw Materials', 'Components', 'Finished Goods', 'Packaging', 'Tools'],
  warehouse: ['Incoming', 'Stored', 'Outgoing', 'Returns', 'Quarantine'],
  food: ['Produce', 'Dairy', 'Meat', 'Beverages', 'Dry Goods'],
  healthcare: ['Medications', 'Equipment', 'Supplies', 'PPE', 'Lab Reagents'],
  technology: ['Hardware', 'Software Licenses', 'Accessories', 'Components', 'Peripherals'],
};

export function Onboarding() {
  const navigate = useNavigate();
  const { business, refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    industry: '',
    currency: 'USD',
    timezone: 'UTC',
    enableAI: true,
    categories: [] as string[],
  });

  const handleIndustrySelect = (industryId: string) => {
    setFormData({
      ...formData,
      industry: industryId,
      categories: DEFAULT_CATEGORIES[industryId] || [],
    });
  };

  const handleToggleCategory = (category: string) => {
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // Update business with onboarding data
      if (business?.id) {
        await supabase
          .from('businesses')
          .update({
            industry: formData.industry,
            currency: formData.currency,
            timezone: formData.timezone,
            settings: {
              enableAI: formData.enableAI,
            },
          } as Record<string, unknown>)
          .eq('id', business.id);

        // Create default categories
        if (formData.categories.length > 0) {
          const categoryData = formData.categories.map((name, index) => ({
            business_id: business.id,
            name,
            color: ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5],
          }));

          await supabase.from('categories').insert(categoryData as Record<string, unknown>[]);
        }

        await refreshProfile();
        toast.success('Setup complete! Welcome to VEE.');
        navigate('/');
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#EEF2FF] rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-[#4F46E5]" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Tell us about your business</h2>
              <p className="text-gray-500 mt-2">
                This helps us customize VEE for your specific needs
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {INDUSTRIES.map((industry) => {
                const Icon = industry.icon;
                return (
                  <button
                    key={industry.id}
                    onClick={() => handleIndustrySelect(industry.id)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      formData.industry === industry.id
                        ? 'border-[#4F46E5] bg-[#EEF2FF]'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 mb-3 ${
                        formData.industry === industry.id ? 'text-[#4F46E5]' : 'text-gray-500'
                      }`}
                    />
                    <p
                      className={`font-medium ${
                        formData.industry === industry.id ? 'text-[#4F46E5]' : 'text-gray-900'
                      }`}
                    >
                      {industry.name}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Currency</Label>
                <select
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                >
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Timezone</Label>
                <select
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-gray-200 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                  <option value="Europe/London">London</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#EEF2FF] rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-[#4F46E5]" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Set up your categories</h2>
              <p className="text-gray-500 mt-2">
                We've suggested some categories based on your industry
              </p>
            </div>

            <div className="space-y-3">
              <Label>Select categories for your products</Label>
              <div className="flex flex-wrap gap-2">
                {formData.categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => handleToggleCategory(category)}
                    className="px-4 py-2 rounded-full bg-[#4F46E5] text-white text-sm font-medium flex items-center gap-2"
                  >
                    {category}
                    <Check className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <Label className="mb-3 block">Add custom category</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter category name"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const value = (e.target as HTMLInputElement).value.trim();
                      if (value && !formData.categories.includes(value)) {
                        setFormData({
                          ...formData,
                          categories: [...formData.categories, value],
                        });
                        (e.target as HTMLInputElement).value = '';
                      }
                    }
                  }}
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    const input = document.querySelector('input[placeholder="Enter category name"]') as HTMLInputElement;
                    const value = input.value.trim();
                    if (value && !formData.categories.includes(value)) {
                      setFormData({
                        ...formData,
                        categories: [...formData.categories, value],
                      });
                      input.value = '';
                    }
                  }}
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#EEF2FF] rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-[#4F46E5]" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Enable AI Features</h2>
              <p className="text-gray-500 mt-2">
                Let AI help you make smarter inventory decisions
              </p>
            </div>

            <Card className="border-[#4F46E5]/20 bg-[#EEF2FF]/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">AI-Powered Insights</h3>
                    <ul className="mt-2 space-y-1 text-sm text-gray-600">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-600" />
                        Smart reorder suggestions
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-600" />
                        Demand forecasting
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-600" />
                        Anomaly detection
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-600" />
                        Trend analysis
                      </li>
                    </ul>
                  </div>
                  <Switch
                    checked={formData.enableAI}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, enableAI: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> AI features require a Gemini API key to be configured in
                your environment variables. You can enable this later in settings.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-all ${
                  step >= s
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {s}
              </div>
            ))}
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4F46E5] transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <Card className="border-gray-200 shadow-lg">
          <CardContent className="p-8">{renderStep()}</CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          {step < 3 ? (
            <Button
              onClick={() => setStep(step + 1)}
              className="bg-[#4F46E5]"
              disabled={step === 1 && !formData.industry}
            >
              Continue
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              className="bg-[#4F46E5]"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Setting up...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Complete Setup
                  <Check className="w-4 h-4" />
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
