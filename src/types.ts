export type NavSectionId =
  | 'dashboard'
  | 'statistics'
  | 'ai-integration'
  | 'examples'
  | 'file-limits'
  | 'ip-filtering'
  | 'expiration'
  | 'request-filtering'
  | 'wopi-settings'
  | 'notifications'
  | 'logger-config'
  | 'settings'
  | 'forgotten-files'
  | 'health-check'
  | 'change-password';

export interface NavItemConfig {
  id: NavSectionId;
  label: string;
}
