import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Save, Key, Bot, MessageCircle, ChevronRight, Check } from 'lucide-react';
import { useOnboardingStore } from '../stores/useOnboardingStore';
import { useAuthStore } from '../../auth/stores/useAuthStore';

const STEPS = [
  { id: 'welcome', title: 'Bienvenido', icon: Bot },
  { id: 'github', title: 'GitHub', icon: Key },
  { id: 'llm', title: 'IA / LLM', icon: Key },
  { id: 'telegram', title: 'Telegram', icon: MessageCircle },
  { id: 'review', title: 'Resumen', icon: Check },
];

export default function OnboardingForm() {
  const navigate = useNavigate();
  const { fetchMe } = useAuthStore();
  const { config, loading, error, fetchConfig, saveConfig, clearError } = useOnboardingStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    github_token: '',
    telegram_bot_token: '',
    telegram_allowed_users: '',
    moonshot_api_key: '',
    opencode_api_key: '',
    preferred_llm_provider: 'moonshot',
    preferred_model: 'kimi-k2.6',
  });

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  useEffect(() => {
    if (config) {
      setFormData({
        github_token: config.github_token || '',
        telegram_bot_token: config.telegram_bot_token || '',
        telegram_allowed_users: config.telegram_allowed_users || '',
        moonshot_api_key: config.moonshot_api_key || '',
        opencode_api_key: config.opencode_api_key || '',
        preferred_llm_provider: config.preferred_llm_provider || 'moonshot',
        preferred_model: config.preferred_model || 'kimi-k2.6',
      });
    }
  }, [config]);

  const handleSave = async () => {
    clearError();
    const success = await saveConfig(formData);
    if (success) {
      await fetchMe();
      navigate({ to: '/' });
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto">
              <Bot size={40} className="text-accent" />
            </div>
            <h2 className="text-xl font-semibold">¡Bienvenido a Codebot!</h2>
            <p className="text-gray-400 text-sm">
              Vamos a configurar las herramientas que necesitas para empezar a usar Kimi CLI
              con tus repositorios de GitHub.
            </p>
            <p className="text-gray-500 text-xs">
              Puedes saltar cualquier paso y configurarlo más tarde desde Ajustes.
            </p>
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-accent">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              <h2 className="text-lg font-semibold">GitHub</h2>
            </div>
            <p className="text-sm text-gray-400">
              Necesitas un Personal Access Token de GitHub para acceder a tus repositorios.
            </p>
            <div>
              <label className="block text-sm text-gray-400 mb-1">GitHub Token</label>
              <input
                type="password"
                value={formData.github_token}
                onChange={(e) => updateField('github_token', e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx"
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Crea uno en Settings → Developer settings → Personal access tokens
              </p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Key size={24} className="text-accent" />
              <h2 className="text-lg font-semibold">Proveedor de IA</h2>
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">Proveedor</label>
              <select
                value={formData.preferred_llm_provider}
                onChange={(e) => updateField('preferred_llm_provider', e.target.value)}
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accent"
              >
                <option value="moonshot">Moonshot (Kimi)</option>
                <option value="openrouter">OpenRouter</option>
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Modelo</label>
              <input
                type="text"
                value={formData.preferred_model}
                onChange={(e) => updateField('preferred_model', e.target.value)}
                placeholder="kimi-k2.6"
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">API Key (Moonshot)</label>
              <input
                type="password"
                value={formData.moonshot_api_key}
                onChange={(e) => updateField('moonshot_api_key', e.target.value)}
                placeholder="sk-xxxxxxxx"
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">API Key (OpenCode)</label>
              <input
                type="password"
                value={formData.opencode_api_key}
                onChange={(e) => updateField('opencode_api_key', e.target.value)}
                placeholder="sk-xxxxxxxx"
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <MessageCircle size={24} className="text-accent" />
              <h2 className="text-lg font-semibold">Telegram (opcional)</h2>
            </div>
            <p className="text-sm text-gray-400">
              Recibe notificaciones de tus tareas en Telegram.
            </p>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">Bot Token</label>
              <input
                type="password"
                value={formData.telegram_bot_token}
                onChange={(e) => updateField('telegram_bot_token', e.target.value)}
                placeholder="123456:ABC-DEF..."
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Usuarios permitidos (IDs separados por coma)</label>
              <input
                type="text"
                value={formData.telegram_allowed_users}
                onChange={(e) => updateField('telegram_allowed_users', e.target.value)}
                placeholder="123456789, 987654321"
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Check size={24} className="text-green-400" />
              <h2 className="text-lg font-semibold">Resumen</h2>
            </div>
            
            <div className="bg-dark-800 rounded-lg p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">GitHub</span>
                <span className={formData.github_token ? 'text-green-400' : 'text-gray-500'}>
                  {formData.github_token ? '✓ Configurado' : 'No configurado'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Proveedor IA</span>
                <span className="text-white">{formData.preferred_llm_provider}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Moonshot API Key</span>
                <span className={formData.moonshot_api_key ? 'text-green-400' : 'text-gray-500'}>
                  {formData.moonshot_api_key ? '✓ Configurado' : 'No configurado'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Telegram</span>
                <span className={formData.telegram_bot_token ? 'text-green-400' : 'text-gray-500'}>
                  {formData.telegram_bot_token ? '✓ Configurado' : 'No configurado'}
                </span>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400">
                {error}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Progress */}
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                  index <= currentStep
                    ? 'bg-accent text-white'
                    : 'bg-dark-700 text-gray-500'
                }`}
              >
                {index < currentStep ? (
                  <Check size={14} />
                ) : (
                  index + 1
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-dark-800 rounded-xl p-6 border border-dark-700 mb-6">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="flex gap-3">
          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1 bg-dark-700 hover:bg-dark-600 text-white py-3 rounded-lg font-medium transition-colors"
            >
              Atrás
            </button>
          )}
          
          {currentStep < STEPS.length - 1 ? (
            <button
              onClick={() => setCurrentStep(currentStep + 1)}
              className="flex-1 bg-accent hover:bg-accent-hover text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
            >
              Siguiente
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <span className="animate-spin">⌛</span>
              ) : (
                <>
                  <Save size={16} />
                  Guardar y empezar
                </>
              )}
            </button>
          )}
        </div>

        {/* Skip */}
        {currentStep < STEPS.length - 1 && (
          <button
            onClick={handleSave}
            className="w-full mt-4 text-sm text-gray-500 hover:text-gray-300"
          >
            Saltar configuración →
          </button>
        )}
      </div>
    </div>
  );
}
