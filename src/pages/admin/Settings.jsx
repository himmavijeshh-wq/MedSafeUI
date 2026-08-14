import { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { 
  Palette, Sun, Moon, Type, Layout, Save, RefreshCw, Check, Sparkles, Sliders, Eye
} from 'lucide-react';

const ACCENT_COLORS = [
  { name: 'Deep Violet', hex: '#5a4bda' },
  { name: 'Medical Teal', hex: '#0d9488' },
  { name: 'Royal Blue', hex: '#2563eb' },
  { name: 'Emerald Green', hex: '#059669' },
  { name: 'Crimson Red', hex: '#dc2626' },
  { name: 'Amber Gold', hex: '#d97706' },
  { name: 'Amethyst Purple', hex: '#7c3aed' }
];

const SIDEBAR_COLORS = [
  { name: 'Dark Navy', hex: '#1e1b4b' },
  { name: 'Obsidian Black', hex: '#0f172a' },
  { name: 'Royal Obsidian', hex: '#2e1065' },
  { name: 'Midnight Charcoal', hex: '#111827' },
  { name: 'Minimal Light', hex: '#ffffff' }
];

const FONT_FAMILIES = [
  { name: 'Inter (Modern Sans)', value: 'Inter' },
  { name: 'Outfit (Clean Geometric)', value: 'Outfit' },
  { name: 'Roboto (Google Standard)', value: 'Roboto' },
  { name: 'Poppins (Friendly Round)', value: 'Poppins' },
  { name: 'System Default', value: '-apple-system, BlinkMacSystemFont, Segoe UI' }
];

const FONT_WEIGHTS = [
  { name: 'Normal (400)', value: '400' },
  { name: 'Medium (500)', value: '500' },
  { name: 'Semi-Bold (600)', value: '600' },
  { name: 'Bold (700)', value: '700' }
];

export default function Settings() {
  const { themeSettings, saveThemeSettings, previewThemeSettings } = useTheme();

  const [formState, setFormState] = useState(themeSettings);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setFormState(themeSettings);
  }, [themeSettings]);

  const handleChange = (key, value) => {
    const updated = { ...formState, [key]: value };
    setFormState(updated);
    // Instant live preview
    previewThemeSettings(updated);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      await saveThemeSettings(formState);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save settings:', err);
      alert('Failed to save settings to database.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('Reset all theme and appearance settings back to factory defaults?')) return;

    const defaults = {
      themeMode: 'light',
      primaryColor: '#5a4bda',
      sidebarColor: '#1e1b4b',
      fontFamily: 'Inter',
      fontWeight: '500',
      textColor: '#1e293b',
      siteName: 'MedSafe AI'
    };

    setFormState(defaults);
    await saveThemeSettings(defaults);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1080px', margin: '0 auto' }}>
      {/* Top Header Card */}
      <div className="ms-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sliders color="var(--ms-primary)" size={24} />
            <h2 style={{ fontSize: '22px', fontWeight: '700', margin: 0, color: 'var(--ms-primary)' }}>Site Appearance & Theme Customizer</h2>
          </div>
          <p style={{ color: 'var(--ms-text-muted)', fontSize: '13.5px', margin: '4px 0 0 0' }}>
            Manage theme colors, dark/light modes, sidebar styling, and typography stored in MongoDB across the entire platform.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            onClick={handleResetDefaults}
            style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600' }}
          >
            <RefreshCw size={14} /> Reset Defaults
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="ms-btn"
            style={{ padding: '9px 24px', width: 'auto', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px' }}
          >
            {saving ? <RefreshCw size={16} className="animate-spin" /> : saveSuccess ? <Check size={16} /> : <Save size={16} />}
            {saving ? 'Saving...' : saveSuccess ? 'Saved to DB!' : 'Save Settings to DB'}
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div style={{ padding: '12px 18px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid #10b981', color: '#10b981', fontSize: '13.5px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Check size={18} /> Global settings successfully updated and saved in MongoDB! All users will see these theme updates live.
        </div>
      )}

      {/* Grid Settings Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* Card 1: Light vs Dark Theme */}
        <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
            <Sun size={20} color="var(--ms-primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Overall Site Theme Mode</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <button
              type="button"
              onClick={() => handleChange('themeMode', 'light')}
              style={{
                padding: '16px',
                borderRadius: '12px',
                border: formState.themeMode === 'light' ? '2px solid var(--ms-primary)' : '1px solid var(--ms-border)',
                background: formState.themeMode === 'light' ? 'rgba(90, 75, 218, 0.08)' : 'var(--ms-surface)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--ms-text)',
                fontWeight: '600',
                transition: 'all 0.2s'
              }}
            >
              <Sun size={24} color="#f59e0b" />
              <span>☀️ Light Mode</span>
            </button>

            <button
              type="button"
              onClick={() => handleChange('themeMode', 'dark')}
              style={{
                padding: '16px',
                borderRadius: '12px',
                border: formState.themeMode === 'dark' ? '2px solid var(--ms-primary)' : '1px solid var(--ms-border)',
                background: formState.themeMode === 'dark' ? 'rgba(90, 75, 218, 0.08)' : 'var(--ms-surface)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--ms-text)',
                fontWeight: '600',
                transition: 'all 0.2s'
              }}
            >
              <Moon size={24} color="#a78bfa" />
              <span>🌙 Dark Mode</span>
            </button>
          </div>
        </div>

        {/* Card 2: Primary Accent Theme Color */}
        <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
            <Palette size={20} color="var(--ms-primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Primary Accent Theme Color</h3>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {ACCENT_COLORS.map(c => (
              <button
                key={c.hex}
                type="button"
                onClick={() => handleChange('primaryColor', c.hex)}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: c.hex,
                  border: formState.primaryColor === c.hex ? '3px solid var(--ms-text)' : 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: formState.primaryColor === c.hex ? '0 0 10px rgba(0,0,0,0.3)' : 'none'
                }}
                title={c.name}
              >
                {formState.primaryColor === c.hex && <Check size={16} color="white" />}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600' }}>Custom Hex:</label>
            <input
              type="color"
              value={formState.primaryColor}
              onChange={(e) => handleChange('primaryColor', e.target.value)}
              style={{ width: '40px', height: '34px', border: 'none', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
            />
            <input
              type="text"
              value={formState.primaryColor}
              onChange={(e) => handleChange('primaryColor', e.target.value)}
              style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13px', fontWeight: '600' }}
            />
          </div>
        </div>

        {/* Card 3: Sidebar Color */}
        <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
            <Layout size={20} color="var(--ms-primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Sidebar Background Color</h3>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {SIDEBAR_COLORS.map(c => (
              <button
                key={c.hex}
                type="button"
                onClick={() => handleChange('sidebarColor', c.hex)}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: c.hex,
                  border: formState.sidebarColor === c.hex ? '3px solid var(--ms-primary)' : '1px solid var(--ms-border)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: formState.sidebarColor === c.hex ? '0 0 8px rgba(90,75,218,0.4)' : 'none'
                }}
                title={c.name}
              >
                {formState.sidebarColor === c.hex && <Check size={16} color={c.hex === '#ffffff' ? '#1e293b' : 'white'} />}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600' }}>Custom Hex:</label>
            <input
              type="color"
              value={formState.sidebarColor}
              onChange={(e) => handleChange('sidebarColor', e.target.value)}
              style={{ width: '40px', height: '34px', border: 'none', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
            />
            <input
              type="text"
              value={formState.sidebarColor}
              onChange={(e) => handleChange('sidebarColor', e.target.value)}
              style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13px', fontWeight: '600' }}
            />
          </div>
        </div>

        {/* Card 4: Typography Customization */}
        <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
            <Type size={20} color="var(--ms-primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Typography & Font Styling</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Font Family:</label>
              <select
                value={formState.fontFamily}
                onChange={(e) => handleChange('fontFamily', e.target.value)}
                style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
              >
                {FONT_FAMILIES.map(f => (
                  <option key={f.value} value={f.value}>{f.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Font Weight / Boldness:</label>
              <select
                value={formState.fontWeight}
                onChange={(e) => handleChange('fontWeight', e.target.value)}
                style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'var(--ms-surface)', color: 'var(--ms-text)', fontSize: '13.5px' }}
              >
                {FONT_WEIGHTS.map(w => (
                  <option key={w.value} value={w.value}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

      </div>

      {/* Live Preview Section */}
      <div className="ms-card" style={{ background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid var(--ms-border)', paddingBottom: '12px' }}>
          <Eye size={20} color="var(--ms-primary)" />
          <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Real-Time Live UI Theme Preview</h3>
        </div>

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {/* Mini Sidebar Preview */}
          <div style={{ width: '180px', background: formState.sidebarColor, borderRadius: '12px', padding: '16px', color: formState.sidebarColor === '#ffffff' ? '#1e293b' : 'white', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontWeight: '700', fontSize: '14px', color: formState.primaryColor }}>MedSafe AI</div>
            <div style={{ padding: '8px 12px', borderRadius: '8px', background: formState.primaryColor, color: 'white', fontSize: '12px', fontWeight: '600' }}>
              Dashboard
            </div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Check Medicine</div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Prescriptions</div>
          </div>

          {/* Mini Content Card Preview */}
          <div style={{ flex: 1, minWidth: '260px', padding: '20px', borderRadius: '12px', background: 'var(--ms-surface)', border: '1px solid var(--ms-border)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--ms-primary)', fontWeight: formState.fontWeight }}>Sample Clinical Card</h4>
              <span style={{ padding: '3px 10px', borderRadius: '12px', background: formState.primaryColor, color: 'white', fontSize: '11px', fontWeight: '700' }}>Active</span>
            </div>

            <p style={{ margin: 0, fontSize: '13px', color: 'var(--ms-text)', lineHeight: '1.5', fontFamily: formState.fontFamily }}>
              This preview reflects real-time font family ({formState.fontFamily}), accent color ({formState.primaryColor}), and theme mode ({formState.themeMode}).
            </p>

            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button className="ms-btn" style={{ padding: '8px 16px', width: 'auto', fontSize: '12.5px', background: formState.primaryColor }}>
                Primary Action
              </button>
              <button style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--ms-border)', background: 'transparent', color: 'var(--ms-text)', fontSize: '12.5px', fontWeight: '600', cursor: 'pointer' }}>
                Secondary Button
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
