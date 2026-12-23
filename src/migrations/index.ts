import * as migration_001_initial from './001_initial';
import * as migration_002_service_requests from './002_service_requests';
import * as migration_003_client_portal from './003_client_portal';
import * as migration_004_portal_submittals from './004_portal_submittals';
import * as migration_005_admin_requests from './005_admin_requests';
import * as migration_006_admin_settings from './006_admin_settings';
import * as migration_007_assistant from './007_assistant';
import * as migration_008_academy from './008_academy';
import * as migration_009_insights_faq from './009_insights_faq';
import * as migration_010_legal_pages from './010_legal_pages';
import * as migration_011_office_details from './011_office_details';
import * as migration_012_private_tables from './012_private_tables';
import * as migration_013_upload_locations from './013_upload_locations';

export const migrations = [
  {
    up: migration_001_initial.up,
    down: migration_001_initial.down,
    name: '001_initial',
  },
  {
    up: migration_002_service_requests.up,
    down: migration_002_service_requests.down,
    name: '002_service_requests',
  },
  {
    up: migration_003_client_portal.up,
    down: migration_003_client_portal.down,
    name: '003_client_portal',
  },
  {
    up: migration_004_portal_submittals.up,
    down: migration_004_portal_submittals.down,
    name: '004_portal_submittals',
  },
  {
    up: migration_005_admin_requests.up,
    down: migration_005_admin_requests.down,
    name: '005_admin_requests',
  },
  {
    up: migration_006_admin_settings.up,
    down: migration_006_admin_settings.down,
    name: '006_admin_settings',
  },
  {
    up: migration_007_assistant.up,
    down: migration_007_assistant.down,
    name: '007_assistant',
  },
  {
    up: migration_008_academy.up,
    down: migration_008_academy.down,
    name: '008_academy',
  },
  {
    up: migration_009_insights_faq.up,
    down: migration_009_insights_faq.down,
    name: '009_insights_faq',
  },
  {
    up: migration_010_legal_pages.up,
    down: migration_010_legal_pages.down,
    name: '010_legal_pages',
  },
  {
    up: migration_011_office_details.up,
    down: migration_011_office_details.down,
    name: '011_office_details',
  },
  {
    up: migration_012_private_tables.up,
    down: migration_012_private_tables.down,
    name: '012_private_tables',
  },
  {
    up: migration_013_upload_locations.up,
    down: migration_013_upload_locations.down,
    name: '013_upload_locations'
  },
];
