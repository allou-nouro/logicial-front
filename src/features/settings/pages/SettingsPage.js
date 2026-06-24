import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiSave, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Switch from '../../../components/ui/Switch';
import Select from '../../../components/ui/Select';
import { useSettings } from '../../../store/SettingsContext';
import { useAuth } from '../../../store/AuthContext';
import { useNotification } from '../../../store/NotificationContext';
import '../styles/SettingsPage.css';

function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { settings, updateSettings } = useSettings();
  const { isManager, changeManagerPassword } = useAuth();
  const { success, error } = useNotification();

  const [form, setForm] = useState({ ...settings });
  const [pwdForm, setPwdForm] = useState({ newPassword: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState({ new: false, confirm: false });

  const handleSave = () => {
    updateSettings(form);
    success(t('settings.saved'));
  };

  const handleChangePassword = () => {
    if (!pwdForm.newPassword) {
      error(t('settings.errorPasswordRequired'));
      return;
    }
    if (pwdForm.newPassword.length < 4) {
      error(t('settings.errorPasswordLength'));
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      error(t('settings.errorPasswordMismatch'));
      return;
    }
    changeManagerPassword(pwdForm.newPassword);
    success(t('settings.successPasswordChanged'));
    setPwdForm({ newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        actions={
          <Button variant="primary" icon={<FiSave />} onClick={handleSave}>
            {t('settings.save')}
          </Button>
        }
      />

      <div className="settings-grid">
        <Card className="settings-section">
          <div className="section-header">
            <h3>{t('settings.storeInfo')}</h3>
          </div>
          <div className="settings-form">
            <Input
              label={t('settings.storeName')}
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            />
            <Input
              label={t('settings.phone')}
              value={form.storePhone}
              onChange={(e) => setForm({ ...form, storePhone: e.target.value })}
            />
            <Input
              label={t('settings.address')}
              value={form.storeAddress}
              onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
            />
          </div>
        </Card>

        <Card className="settings-section">
          <div className="section-header">
            <h3>{t('settings.invoiceSettings')}</h3>
          </div>
          <div className="settings-form">
            <div className="form-row">
              <Input
                label={t('settings.taxRate')}
                type="number"
                value={form.taxRate}
                onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
              />
              <Input
                label={t('settings.currency')}
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              />
            </div>
            <Input
              label={t('settings.receiptFooter')}
              value={form.receiptFooter}
              onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })}
            />
          </div>
        </Card>

        <Card className="settings-section">
          <div className="section-header">
            <h3>{t('settings.stockSettings')}</h3>
          </div>
          <div className="settings-form">
            <Input
              label={t('settings.lowStockAlert')}
              type="number"
              value={form.lowStockAlert}
              onChange={(e) => setForm({ ...form, lowStockAlert: e.target.value })}
            />
          </div>
        </Card>

        <Card className="settings-section">
          <div className="section-header">
            <h3>{t('settings.systemSettings')}</h3>
          </div>
          <div className="settings-form">
            <div className="settings-switch-row">
              <span>{t('settings.barcodeSound')}</span>
              <Switch
                checked={form.enableBarcodeSound}
                onChange={(e) => setForm({ ...form, enableBarcodeSound: e.target.checked })}
              />
            </div>
            <div className="settings-switch-row">
              <span>{t('settings.autoPrint')}</span>
              <Switch
                checked={form.autoPrint}
                onChange={(e) => setForm({ ...form, autoPrint: e.target.checked })}
              />
            </div>
            <Select
              label={t('settings.language')}
              options={[
                { value: 'ar', label: t('settings.arabic') },
                { value: 'fr', label: t('settings.french') },
              ]}
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
            />
          </div>
        </Card>

        {isManager && (
          <Card className="settings-section settings-section-full">
            <div className="section-header">
              <h3>{t('settings.changePassword')}</h3>
              <FiLock className="text-tertiary" />
            </div>
            <div className="settings-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t('settings.newPassword')}</label>
                  <div className="password-input-wrapper">
                    <input
                      type={showPwd.new ? 'text' : 'password'}
                      className="input-field"
                      value={pwdForm.newPassword}
                      onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                      placeholder={t('settings.newPasswordPlaceholder')}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPwd({ ...showPwd, new: !showPwd.new })}
                    >
                      {showPwd.new ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('settings.confirmPassword')}</label>
                  <div className="password-input-wrapper">
                    <input
                      type={showPwd.confirm ? 'text' : 'password'}
                      className="input-field"
                      value={pwdForm.confirmPassword}
                      onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                      placeholder={t('settings.confirmPasswordPlaceholder')}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPwd({ ...showPwd, confirm: !showPwd.confirm })}
                    >
                      {showPwd.confirm ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
              </div>
              <div className="form-actions" style={{ borderTop: 'none', marginTop: '8px' }}>
                <Button variant="primary" icon={<FiLock />} onClick={handleChangePassword}>
                  {t('settings.changePasswordBtn')}
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

export default SettingsPage;
