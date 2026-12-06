-- Optional figure sources for Studio → Website → Social media & influence:
-- YouTube Data API and Meta Graph API. Additive: existing providers are unchanged.
alter table integration_configs drop constraint if exists integration_configs_provider_check;
alter table integration_configs add constraint integration_configs_provider_check
  check (provider in ('paystack','hubtel','google','zoom','smtp','r2','mnotify','ai','youtube','meta'));
