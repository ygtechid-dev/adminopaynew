export interface MenuItemTypes {
  key: string;
  label: string;
  isTitle?: boolean;
  icon?: string;
  url?: string;
  parentKey?: string;
  target?: string;
  children?: MenuItemTypes[];
}

const MENU_ITEMS: MenuItemTypes[] = [
  {
    key: 'menu',
    label: 'Menu',
    isTitle: true,
  },
  {
    key: 'dashboard',
    label: 'Dashboard',
    isTitle: false,
    icon: 'mgc_home_3_line',
    url: '/dashboard'
  },
  {
    key: 'members',
    label: 'Members',
    isTitle: true,
    url: '/error-404'
  },
  {
    key: 'admin',
    label: 'Admin',
    isTitle: false,
    icon: 'mgc_user_3_line',
    children: [
      {
        key: 'administrator',
        label: 'Administrator',
           url: '/error-404',
        parentKey: 'apps-project',
        
      },
      {
        key: 'project-detail',
        label: 'Admin Groups',
           url: '/error-404',
        parentKey: 'apps-project',
      },
     
    ]
  },
  {
    key: 'apps-tickets',
    label: 'Users',
    isTitle: false,
    icon: 'mgc_user_4_line',
    url: '/apps/tickets',
  },
   {
    key: 'agents',
    label: 'Agen PPOB',
    isTitle: false,
    icon: 'mgc_user_1_line',
    url: '/apps/agents',
  },
  {
    key: 'apps-file-manager',
    label: `Driver / Provider`,
    isTitle: false,
    icon: 'mgc_user_5_line',
     children: [
      {
        key: 'administrator',
        label: 'Manage Driver / Provider',
                  url: '/error-404',
        parentKey: 'apps-project',
      },
      {
        key: 'project-detail',
        label: 'Manage Vehicles',
                   url: '/error-404',
        parentKey: 'apps-project',
      },
     
    ]
  },
  {
    key: 'apps-kanban',
    label: 'Stores',
    isTitle: false,
    icon: 'mgc_store_2_line',
   url: '/error-404',
  },
  
  {
    key: 'custom',
    label: 'Services',
    isTitle: true,
    
  },
  {
    key: 'auth',
    label: 'Taxi Services',
    isTitle: false,
    icon: 'mgc_car_2_line',
    children: [
      {
        key: 'auth-login',
        label: 'Manage Service Category',
        url: '/error-404',
        parentKey: 'auth',
        
      },
      {
        key: 'auth-register',
        label: 'Vehicle Type',
        url: '/error-404',
        parentKey: 'auth',
      },
      {
        key: 'auth-recover-password',
        label: 'Rental Packages',
        url: '/error-404',
        parentKey: 'auth',
      },
      {
        key: 'auth-lock-screen',
        label: 'Manage Ride Profiles',
        url: '/error-404',
        parentKey: 'auth',
      },
       {
        key: 'auth-lock-screen',
        label: 'Manage Ride Profiles',
        url: '/error-404',
        parentKey: 'auth',
      },
       {
        key: 'auth-lock-screen',
        label: 'Taxi Bid Services',
       url: '/error-404',
        parentKey: 'auth',
      },
       {
        key: 'auth-lock-screen',
        label: 'Intercity Rides',
       url: '/error-404',
        parentKey: 'auth',
      },
{
        key: 'auth-lock-screen',
        label: 'Personal Driver',
       url: '/error-404',
        parentKey: 'auth',
      },
      
    ]
  },
  {
    key: 'pages',
    label: 'Opayment PPOB',
    isTitle: false,
    icon: 'mgc_store_2_line',
    children: [
      {
        key: 'pages-starter',
        label: 'Data Product',
        url: '/pages/starter',
        parentKey: 'pages',
      },
      {
        key: 'pages-timeline',
        label: 'Management Product',
        url: '/pages/timeline',
        parentKey: 'pages',
      },
     
    ]
  },
  {
    key: 'truck',
    label: 'Parcel Delivery',
    isTitle: false,
    icon: 'mgc_truck_line',
    children: [
      {
        key: 'pages-starter',
        label: 'Manage Service Category',
        url: '/error-404',
        parentKey: 'pages',
      },
      {
        key: 'pages-timeline',
        label: 'Vehicle Type',
        url: '/error-404',
        parentKey: 'pages',
      },
       {
        key: 'pages-timeline',
        label: 'Package Type',
       url: '/error-404',
        parentKey: 'pages',
      },
      {
        key: 'pages-truckbanner',
        label: 'Banner',
      url: '/error-404',
        parentKey: 'pages',
      },
     
    ]
  },
  {
    key: 'components',
    label: 'Store Delivery',
    isTitle: false,
    icon: 'mgc_store_2_line',
    children: [
      {
        key: 'ui-accordions',
        label: 'Manage Service Category',
        url: '/error-404',
        parentKey: 'components',
      },
      {
        key: 'ui-alerts',
        label: 'Vehicle Type',
        url: '/error-404',
        parentKey: 'components',
      },
      {
        key: 'ui-avatars',
        label: 'Store Items',
       url: '/error-404',
        parentKey: 'components',
      },
      {
        key: 'ui-buttons',
        label: 'Store Orders',
       url: '/error-404',
        parentKey: 'components',
      },
      {
        key: 'ui-badges',
        label: 'Utility',
       url: '/error-404',
        parentKey: 'components',
      },
      {
        key: 'ui-breadcrumb',
        label: 'Banners',
      url: '/error-404',
        parentKey: 'components',
      },
     
    ],
  },
  {
    key: 'extended',
    label: 'Delivery Genie',
    isTitle: false,
    icon: 'mgc_bike_line',
    children: [
      {
        key: 'extended-swiper',
        label: 'Manage Service / Content',
       url: '/error-404',
        parentKey: 'extended',
      },
      {
        key: 'extended-nestable-list',
        label: 'Banners',
       url: '/error-404',
        parentKey: 'extended',
      },
      {
        key: 'extended-ratings',
        label: 'Vehicle Type',
        url: '/error-404',
        parentKey: 'extended',
      },
      {
        key: 'extended-animation',
        label: 'Delivery Charges',
       url: '/error-404',
        parentKey: 'extended',
      },
    
    ],
  },
  {
    key: 'forms',
    label: 'Delivery Runner',
    isTitle: false,
    icon: 'mgc_bike_line',
    children: [
      {
        key: 'forms-form-elements',
        label: 'Manage Service/Content',
       url: '/error-404',
        parentKey: 'forms',
      },
      {
        key: 'forms-select',
        label: 'Banners',
       url: '/error-404',
        parentKey: 'forms',
      },
      {
        key: 'forms-range',
        label: 'Vehicle Type',
       url: '/error-404',
        parentKey: 'forms',
      },
      {
        key: 'forms-pickers',
        label: 'Delivery Charges',
       url: '/error-404',
        parentKey: 'forms',
      },
    ],
  },
  {
    key: 'bookreports',
    label: 'Booking & Reports',
    isTitle: true,
  },
  {
    key: 'tables',
    label: 'Booking/Orders',
    isTitle: false,
    icon: 'mgc_layout_grid_line',
    children: [
      {
        key: 'tables-basic',
        label: 'Manual Booking',
       url: '/error-404',
        parentKey: 'tables',
      },
      {
        key: 'tables-data',
        label: 'Ride/Job Later Bookings',
       url: '/error-404',
        parentKey: 'tables',
      },
        {
        key: 'tables-data',
        label: 'Trips/Jobs',
       url: '/error-404',
        parentKey: 'tables',
      },
       {
        key: 'tables-data',
        label: 'Create order',
       url: '/error-404',
        parentKey: 'tables',
      },
     
    ],
  },
  {
    key: 'icons',
    label: 'Reviews',
    isTitle: false,
    icon: 'mgc_user_4_line',
    children: [
      {
        key: 'icons-mingcute',
        label: 'Trip/Jobs Reviews',
        url: '/error-404',
        parentKey: 'icons',
      },
      {
        key: 'icons-feather',
        label: 'Bidding Review',
       url: '/error-404',
        parentKey: 'icons',
      },
      {
        key: 'icons-material',
        label: 'RideShare Reviews',
       url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'icons-material',
        label: 'Order Reviews',
      url: '/error-404',
        parentKey: 'icons',
      },
    ],
  },
  {
    key: 'charts',
    label: 'Reports',
    isTitle: false,
    icon: 'mgc_chart_bar_line',
    children: [
      {
        key: 'icons-mingcute',
        label: 'Earning Report',
              url: '/error-404',
        parentKey: 'icons',
      },
      {
        key: 'icons-feather',
        label: 'PPOB Earning Report',
        url: '/ui/icons/feather',
        parentKey: 'icons',
      },
      {
        key: 'icons-material',
        label: 'Payout Report',
        url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'icons-material',
        label: 'Outstanding Report',
        url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'icons-material',
        label: 'Decline/Cancelled Alerts',
         url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'icons-material',
        label: 'Other Reports',
        url: '/error-404',
        parentKey: 'icons',
      },
    ],
  },
    {
      key: 'ppobreport',
    label: 'PPOB Reports',
    isTitle: false,
    icon: 'mgc_chart_bar_line',
    url: '/apps/ppobreports',

   
  },
  
   {
    key: 'location',
    label: 'Location',
    isTitle: true,
  },
  {
    key: 'maps',
    label: 'Manage Locations',
    isTitle: false,
    icon: 'mgc_location_line',
    children: [
      {
        key: 'maps-vector-maps',
        label: 'Geo-Fence Location',
        url: '/error-404',
        parentKey: 'maps',
      },
      {
        key: 'maps-google-maps',
        label: 'Restricted Area',
        url: '/error-404',
        parentKey: 'maps',
      },
       {
        key: 'maps-google-maps',
        label: 'Locationwise Fare',
         url: '/error-404',
        parentKey: 'maps',
      },
       {
        key: 'maps-google-maps',
        label: 'Airport Surcharge',
       url: '/error-404',
        parentKey: 'maps',
      },
      {
        key: 'maps-google-maps',
        label: 'Country',
        url: '/error-404',
        parentKey: 'maps',
      },
       {
        key: 'maps-google-maps',
        label: 'State',
         url: '/error-404',
        parentKey: 'maps',
      },
    ],
  },
  {
      key: 'godsview',
    label: 'Gods View',
    isTitle: false,
    icon: 'mgc_location_line',
     url: '/error-404',
   
  },
  {
      key: 'heatview',
    label: 'Heat View',
    isTitle: false,
    icon: 'mgc_location_2_line',
     url: '/error-404',
   
  },
  {
    key: 'promotion',
    label: 'Promotion & Marketing',
    isTitle: true,
  },
  {
      key: 'promocode',
    label: 'Promocode',
    isTitle: false,
    icon: 'mgc_coupon_line',
   
  },
  {
    key: 'charts',
    label: 'Manage Gift Card',
    isTitle: false,
    icon: 'mgc_gift_line',
    children: [
      {
        key: 'icons-mingcute',
        label: 'Gift Card',
         url: '/error-404',
        parentKey: 'icons',
      },
      {
        key: 'icons-feather',
        label: 'EGV Design Theme',
         url: '/error-404',
        parentKey: 'icons',
      },
     
    ],
  },
   {
      key: 'promocode',
    label: 'Advertisment Banner',
    isTitle: false,
    icon: 'mgc_disc_line',
    url: '/error-404',

   
  },
  {
      key: 'promocode',
    label: 'Banner Home',
    isTitle: false,
    icon: 'mgc_disc_line',
     url: '/error-404',
   
  },
   {
      key: 'marketing',
    label: 'Marketing Level',
    isTitle: false,
    icon: 'mgc_user_1_line',
    url: '/apps/marketing',
   
  },
  {
      key: 'promocode',
    label: 'News',
    isTitle: false,
    icon: 'mgc_news_line',
   
  },
   {
      key: 'broadcastwa',
    label: 'Broadcast WA',
    isTitle: false,
    icon: 'mgc_whatsapp_line',
    url: '/apps/broadcastwa',

   
  },
   {
      key: 'promocode',
    label: 'Broadcast App',
    isTitle: false,
    icon: 'mgc_apple_line',
     url: '/error-404',
   
  },
  {
    key: 'promotion',
    label: 'CMS',
    isTitle: true,
  },
  {
      key: 'websiteall',
    label: 'Website All Pages',
    isTitle: false,
    icon: 'mgc_web_line',
    children: [
      {
        key: 'icons-mingcute',
        label: 'Manage Web Home Page',
        url: '/error-404',
        parentKey: 'icons',
      },
      {
        key: 'icons-feather',
        label: 'Manage Our Service Menu',
        url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'icons-feather',
        label: 'Service Section',
        url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'icons-feather',
        label: 'Manage Earn Page',
        url: '/error-404',
        parentKey: 'icons',
      },
      {
        key: 'icons-feather',
        label: 'Other Pages ',
    url: '/error-404',
        parentKey: 'icons',
      },
     
     
    ],
  },
  {
    key: 'manageintro',
    label: 'Manage Intro App',
    isTitle: false,
    icon: 'mgc_appstore_line',
    children: [
      {
        key: 'onboarding',
        label: 'User App (Onboarding)',
        url: '/apps/onboarding',
        parentKey: 'icons',
      },
      {
        key: 'serprovapp',
        label: 'Service Prov App',
        url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'storeapp',
        label: 'Store App',
       url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'trackapp',
        label: 'Tracking App',
       url: '/error-404',
        parentKey: 'icons',
      },
     
    ],
  },
  {
    key: 'managelang',
    label: 'Manage Language',
    isTitle: false,
    icon: 'mgc_flag_1_line',
    children: [
      {
        key: 'genlab',
        label: 'General Label',
        url: '/error-404',
        parentKey: 'icons',
      },
      {
        key: 'fodlab',
        label: 'Food Delivery Label',
        url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'grolab',
        label: 'Grocery Delivery Label',
         url: '/error-404',
        parentKey: 'icons',
      },
       {
        key: 'medlab',
        label: 'Medicine Delivery Label',
        url: '/error-404',
        parentKey: 'icons',
      },
        {
        key: 'sulab',
        label: 'Supermarket Label',
        url: '/error-404',
        parentKey: 'icons',
      },
     
    ],
  },
   {
      key: 'emtemp',
    label: 'Email Template',
    isTitle: false,
    icon: 'mgc_mail_line',
    url: '/error-404',
  },
  {
      key: 'canres',
    label: 'Cancel Reason',
    isTitle: false,
    icon: 'mgc_disc_line',
    url: '/error-404',
  },
  {
      key: 'faq',
    label: 'FAQ',
    isTitle: false,
    icon: 'mgc_question_line',
    url: '/error-404',
  },
   {
      key: 'help',
    label: 'Help',
    isTitle: false,
      icon: 'mgc_question_line',
    url: '/error-404',
  },
  {
    key: 'support',
    label: 'Support',
    isTitle: true,
     url: '/error-404',
  },
   {
      key: 'contactus',
    label: 'Contact Us Form',
    isTitle: false,
      icon: 'mgc_contacts_line',
    url: '/error-404',
  },
    {
      key: 'sosreq',
    label: 'SOS Request',
    isTitle: false,
      icon: 'mgc_warning_line',
    url: '/error-404',
  },
  {
      key: 'tripjobhelp',
    label: 'Trip/Job Help Req',
    isTitle: false,
      icon: 'mgc_warning_line',
    url: '/error-404',
  },
  {
      key: 'payreq',
    label: 'Payment Request',
    isTitle: false,
      icon: 'mgc_paypal_line',
    url: '/error-404',
  },
   {
      key: 'wdeq',
    label: 'Withdraw Request',
    isTitle: false,
      icon: 'mgc_paypal_line',
    url: '/error-404',
  },
  {
    key: 'setul',
    label: 'Setting & Utilities',
    isTitle: true,
  },
   {
      key: 'generalset',
    label: 'General',
    isTitle: false,
      icon: 'mgc_settings_1_line',
       url: '/error-404',
   
  },
  {
      key: 'payset',
    label: 'Payment Options',
    isTitle: false,
      icon: 'mgc_paypal_line',
       url: '/error-404',
   
  },
   {
      key: 'massev',
    label: 'Master Service',
    isTitle: false,
      icon: 'mgc_settings_2_line',
    url: '/error-404',
  },
   {
      key: 'ppobconfig',
    label: 'PPOB Config',
    isTitle: false,
      icon: 'mgc_settings_3_line',
    url: '/apps/ppobconfig',

   
  },
  {
      key: 'langg',
    label: 'Language',
    isTitle: false,
      icon: 'mgc_settings_4_line',
    url: '/error-404',
  },
   {
      key: 'seoset',
    label: 'SEO Setting',
    isTitle: false,
      icon: 'mgc_settings_5_line',
    url: '/error-404',
  },
    {
      key: 'mapsapi',
    label: 'Maps API Setting',
    isTitle: false,
      icon: 'mgc_settings_6_line',
    url: '/error-404',
  },
   {
      key: 'docsss',
    label: 'Documents',
    isTitle: false,
      icon: 'mgc_document_2_line',
    url: '/error-404',
  },
  {
      key: 'vehmac',
    label: 'Vehicle Make',
    isTitle: false,
      icon: 'mgc_car_door_line',
    url: '/error-404',
  },
   {
      key: 'vehmac',
    label: 'Vehicle Model',
    isTitle: false,
      icon: 'mgc_car_window_line',
    url: '/error-404',
  },
   {
      key: 'dbback',
    label: 'DB Backup',
    isTitle: false,
      icon: 'mgc_settings_6_line',
    url: '/error-404',
  },
   
];

export { MENU_ITEMS };
