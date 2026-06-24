import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiUser, FiChevronDown, FiShield, FiSun, FiMoon, FiGlobe } from 'react-icons/fi';
import Avatar from '../../ui/Avatar';
import Modal from '../../ui/Modal';
import Input from '../../ui/Input';
import Button from '../../ui/Button';
import { useAuth } from '../../../store/AuthContext';
import { useSettings } from '../../../store/SettingsContext';
import { useNotification } from '../../../store/NotificationContext';
import './Header.css';

function Header() {
  const { t, i18n } = useTranslation();
  const { currentUser, switchUser, users, isManager } = useAuth();
  const { settings, toggleTheme, setLanguage } = useSettings();
  const { success, error } = useNotification();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [password, setPassword] = useState('');

  const handleSwitchUser = () => {
    if (!selectedUserId) {
      error(t('header.errorSelectUser'));
      return;
    }
    const success_ = switchUser(Number(selectedUserId), password, isManager);
    if (success_) {
      success(t('header.successSwitch'));
      setShowSwitchModal(false);
      setPassword('');
      setSelectedUserId('');
    } else {
      error(t('header.errorWrongPassword'));
    }
  };

  const otherUsers = users.filter((u) => u.id !== currentUser?.id);
  const currentLang = i18n.language || 'ar';

  return (
    <>
      <header className="header">
        <div className="header-left">
          <div className="header-date">
            {new Date().toLocaleDateString(currentLang === 'fr' ? 'fr-FR' : 'ar-DZ', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
          <div className="header-actions">
            <button
              className="header-action-btn"
              onClick={toggleTheme}
              title={settings.theme === 'dark' ? t('header.dayMode') : t('header.nightMode')}
            >
              {settings.theme === 'dark' ? <FiSun size={16} /> : <FiMoon size={16} />}
            </button>
            <button
              className="header-action-btn"
              onClick={() => setLanguage(currentLang === 'ar' ? 'fr' : 'ar')}
              title={currentLang === 'ar' ? t('header.fr') : t('header.ar')}
            >
              <FiGlobe size={16} />
              <span className="header-lang-label">{currentLang === 'ar' ? 'FR' : 'AR'}</span>
            </button>
          </div>
        </div>

        <div className="header-right">
          <div
            className="header-user"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="header-user-info">
              <span className="header-user-name">{currentUser?.name}</span>
              <span className="header-user-role">
                {currentUser?.type === 'مدير' ? (
                  <>
                    <FiShield /> {t('header.manager')}
                  </>
                ) : (
                  t('header.employee')
                )}
              </span>
            </div>
            <Avatar name={currentUser?.name} size="sm" />
            <FiChevronDown className="header-user-arrow" />
          </div>

          {showUserMenu && (
            <div className="header-user-menu">
              <div className="header-user-menu-header">
                <Avatar name={currentUser?.name} size="md" />
                <div>
                  <div className="font-medium">{currentUser?.name}</div>
                  <div className="text-xs text-tertiary">{currentUser?.type}</div>
                </div>
              </div>
              <div className="header-user-menu-actions">
                <button
                  className="header-user-menu-btn"
                  onClick={() => {
                    setShowUserMenu(false);
                    setShowSwitchModal(true);
                  }}
                >
                  <FiUser />
                  <span>{t('header.switchAccount')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <Modal
        isOpen={showSwitchModal}
        onClose={() => setShowSwitchModal(false)}
        title={t('header.switchAccountTitle')}
        size="sm"
      >
        <div className="switch-account-form">
          <div className="form-group">
            <label className="form-label">{t('header.selectUser')}</label>
            <select
              className="switch-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">{t('header.selectPlaceholder')}</option>
              {otherUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} - {u.type}
                </option>
              ))}
            </select>
          </div>
          {!isManager && (
            <Input
              label={t('header.passwordLabel')}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('header.passwordPlaceholder')}
            />
          )}
          <div className="form-actions" style={{ borderTop: 'none', marginTop: '16px' }}>
            <Button variant="ghost" onClick={() => setShowSwitchModal(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSwitchUser}>
              {isManager ? t('header.login') : t('header.confirm')}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default Header;
