export interface IWidgetSettings {
  widget_key: string;
  widget_enabled: boolean;
  widget_title: string;
  welcome_message: string;
  primary_color: string;
  allowed_origins: string[];
  embed_script: string;
}

export interface IUpdateWidgetSettingsPayload {
  widget_enabled?: boolean;
  widget_title?: string;
  welcome_message?: string;
  primary_color?: string;
  allowed_origins?: string[];
}
