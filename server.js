const express = require('express');
const dns = require('dns').promises;
const app = express();
const port = 3000;

// Add CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, ngrok-skip-browser-warning');
  
  // Add ngrok bypass header
  res.header('ngrok-skip-browser-warning', 'any');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Reduced predefined email provider database (focusing on major consumer providers)
const emailProviders = {
  // Major Global Consumer Providers
  'gmail.com': 'Google Gmail',
  'googlemail.com': 'Google Gmail',
  'outlook.com': 'Microsoft Outlook',
  'hotmail.com': 'Microsoft Hotmail',
  'live.com': 'Microsoft Live',
  'yahoo.com': 'Yahoo Mail',
  'ymail.com': 'Yahoo Mail',
  'aol.com': 'AOL Mail',
  'icloud.com': 'Apple iCloud',
  'me.com': 'Apple iCloud',
  'protonmail.com': 'ProtonMail',
  'proton.me': 'ProtonMail',
  
  // Popular Regional Consumer Providers
  'mail.ru': 'Mail.ru (Russia)',
  'yandex.com': 'Yandex (Russia)',
  'qq.com': 'QQ Mail (China)',
  '163.com': '163.com (China)',
  '126.com': '126.com (China)',
  'naver.com': 'Naver (South Korea)',
  'yahoo.co.jp': 'Yahoo Japan',
  'gmx.com': 'GMX (Germany)',
  'web.de': 'Web.de (Germany)',
  'orange.fr': 'Orange (France)',
  'libero.it': 'Libero (Italy)',
  'uol.com.br': 'UOL (Brazil)',
  'rediffmail.com': 'Rediff (India)',
  
  // Privacy-focused Providers
  'tutanota.com': 'Tutanota',
  'fastmail.com': 'FastMail',
  'hey.com': 'Hey'
};

// Nameserver patterns for identifying DNS/hosting providers
const nsPatterns = {
  // Major Cloud Providers
  'cloudflare': 'Cloudflare',
  'awsdns': 'Amazon Route 53 (AWS)',
  'amazonaws': 'Amazon Web Services (AWS)',
  'azure': 'Microsoft Azure',
  'googledomains': 'Google Domains',
  'google': 'Google Cloud DNS',
  'digitalocean': 'DigitalOcean',
  'linode': 'Linode/Akamai',
  'vultr': 'Vultr',
  
  // Domain Registrars with DNS
  'godaddy': 'GoDaddy',
  'namecheap': 'Namecheap',
  'name.com': 'Name.com',
  'enom': 'eNom',
  'tucows': 'Tucows',
  'networksolutions': 'Network Solutions',
  'register.com': 'Register.com',
  'domain.com': 'Domain.com',
  'hover': 'Hover',
  'dynadot': 'Dynadot',
  'gandi': 'Gandi',
  'inwx': 'INWX',
  'porkbun': 'Porkbun',
  
  // Hosting Providers
  'hostgator': 'HostGator',
  'bluehost': 'Bluehost',
  'siteground': 'SiteGround',
  'dreamhost': 'DreamHost',
  'hostinger': 'Hostinger',
  'a2hosting': 'A2 Hosting',
  'inmotion': 'InMotion Hosting',
  'wpengine': 'WP Engine',
  'kinsta': 'Kinsta',
  'liquidweb': 'Liquid Web',
  'rackspace': 'Rackspace',
  
  // European Providers
  'ovh': 'OVH',
  'ionos': 'IONOS',
  '1and1': '1&1 IONOS',
  'strato': 'Strato',
  'hetzner': 'Hetzner',
  'netcup': 'Netcup',
  'aruba': 'Aruba',
  'infomaniak': 'Infomaniak',
  'hostpoint': 'Hostpoint',
  'transip': 'TransIP',
  'versio': 'Versio',
  'combell': 'Combell',
  
  // Asian Providers
  'aliyun': 'Alibaba Cloud',
  'alibabacloud': 'Alibaba Cloud',
  'tencent': 'Tencent Cloud',
  'huawei': 'Huawei Cloud',
  'sakura': 'Sakura Internet',
  'xserver': 'Xserver',
  'conoha': 'ConoHa',
  'naver': 'Naver Cloud',
  'kakao': 'Kakao',
  'gabia': 'Gabia',
  
  // DNS Services
  'dnsimple': 'DNSimple',
  'dnsmadeeasy': 'DNS Made Easy',
  'nsone': 'NS1',
  'ultradns': 'UltraDNS',
  'easydns': 'EasyDNS',
  'dyn': 'Oracle Dyn',
  'route53': 'Amazon Route 53',
  'he.net': 'Hurricane Electric',
  'freedns': 'FreeDNS',
  
  // CDN Providers
  'akamai': 'Akamai',
  'fastly': 'Fastly',
  'stackpath': 'StackPath',
  'bunny': 'BunnyCDN',
  'keycdn': 'KeyCDN',
  
  // Website Builders
  'wix': 'Wix',
  'squarespace': 'Squarespace',
  'weebly': 'Weebly',
  'shopify': 'Shopify',
  'bigcommerce': 'BigCommerce',
  'webflow': 'Webflow'
};

// Hosting provider patterns based on reverse DNS and IP patterns
const hostingPatterns = {
  'cloudflare': 'Cloudflare',
  'amazonaws': 'Amazon Web Services (AWS)',
  'ec2': 'Amazon EC2',
  'azure': 'Microsoft Azure',
  'googleusercontent': 'Google Cloud',
  'google': 'Google Cloud Platform',
  'digitalocean': 'DigitalOcean',
  'linode': 'Linode/Akamai',
  'vultr': 'Vultr',
  'ovh': 'OVH',
  'hetzner': 'Hetzner',
  'contabo': 'Contabo',
  'godaddy': 'GoDaddy',
  'hostgator': 'HostGator',
  'bluehost': 'Bluehost',
  'siteground': 'SiteGround',
  'dreamhost': 'DreamHost',
  'wpengine': 'WP Engine',
  'kinsta': 'Kinsta',
  'liquidweb': 'Liquid Web',
  'rackspace': 'Rackspace',
  'ionos': 'IONOS',
  '1and1': '1&1 IONOS',
  'hostinger': 'Hostinger',
  'namecheap': 'Namecheap',
  'vercel': 'Vercel',
  'netlify': 'Netlify',
  'heroku': 'Heroku',
  'render': 'Render',
  'railway': 'Railway',
  'fly.io': 'Fly.io',
  'scaleway': 'Scaleway',
  'aruba': 'Aruba',
  'hivelocity': 'Hivelocity',
  'choopa': 'Choopa (Vultr)',
  'psychz': 'Psychz Networks',
  'servermania': 'ServerMania',
  'colocrossing': 'ColoCrossing',
  'quadranet': 'QuadraNet'
};

// MX record patterns for identifying business email providers worldwide
const mxPatterns = {
  // Major Global Providers
  'gmail': 'Google Gmail',
  'googlemail': 'Google Gmail',
  'google': 'Google Workspace',
  'outlook': 'Microsoft Outlook',
  'office365': 'Microsoft Office 365',
  'exchange': 'Microsoft Exchange',
  'hotmail': 'Microsoft Hotmail',
  'live': 'Microsoft Live',
  'yahoo': 'Yahoo Mail',
  'aol': 'AOL Mail',
  'zoho': 'Zoho Mail',
  'protonmail': 'ProtonMail',
  'tutanota': 'Tutanota',
  'fastmail': 'FastMail',
  
  // Cloud & Enterprise Email Services
  'amazonaws': 'Amazon SES/WorkMail',
  'amazonses': 'Amazon SES',
  'workmail': 'Amazon WorkMail',
  'mailgun': 'Mailgun',
  'sendgrid': 'SendGrid',
  'mandrill': 'Mandrill',
  'postmark': 'Postmark',
  'sparkpost': 'SparkPost',
  'mailchimp': 'Mailchimp Transactional',
  'sendinblue': 'Sendinblue',
  'constantcontact': 'Constant Contact',
  'campaignmonitor': 'Campaign Monitor',
  
  // Hosting & Domain Providers
  'godaddy': 'GoDaddy Email',
  'namecheap': 'Namecheap Email',
  'bluehost': 'Bluehost Email',
  'hostgator': 'HostGator Email',
  'siteground': 'SiteGround Email',
  'dreamhost': 'DreamHost Email',
  'ionos': 'IONOS Email',
  '1and1': '1&1 IONOS',
  'ovh': 'OVH Mail',
  'rackspace': 'Rackspace Email',
  'cloudflare': 'Cloudflare Email',
  
  // Control Panel Solutions
  'cpanel': 'cPanel Email',
  'plesk': 'Plesk Mail',
  'zimbra': 'Zimbra',
  'kerio': 'Kerio Connect',
  'smartermail': 'SmarterMail',
  'mdaemon': 'MDaemon',
  'icewarp': 'IceWarp',
  'axigen': 'Axigen',
  'mailsite': 'MailSite',
  'surgemail': 'SurgeMail',
  
  // European Business Providers
  'cleanmx': 'CleanMX (Portugal)',
  'fortinet': 'Fortinet Email Security',
  'barracuda': 'Barracuda Email Security',
  'mimecast': 'Mimecast',
  'proofpoint': 'Proofpoint',
  'symantec': 'Symantec Email Security',
  'trendmicro': 'Trend Micro Email Security',
  'sophos': 'Sophos Email',
  'kaspersky': 'Kaspersky Security for Mail Server',
  'checkpoint': 'Check Point Email Security',
  'mcafee': 'McAfee Email Security',
  'eset': 'ESET Mail Security',
  'bitdefender': 'Bitdefender Email Security',
  'fsecure': 'F-Secure Email Security',
  'avira': 'Avira Email Security',
  'avg': 'AVG Email Security',
  'avast': 'Avast Email Security',
  
  // European Hosting/Email Providers
  'strato': 'Strato (Germany)',
  'netcup': 'Netcup (Germany)',
  'hetzner': 'Hetzner (Germany)',
  'mittwald': 'Mittwald (Germany)',
  'webgo': 'Webgo (Germany)',
  'domainfactory': 'DomainFactory (Germany)',
  'hosteurope': 'Host Europe (Germany)',
  'alfahosting': 'Alfahosting (Germany)',
  'allinkl': 'All-Inkl (Germany)',
  'worldsoft': 'World4You (Austria)',
  'hosting2go': 'Hosting2go (Austria)',
  'one': 'One.com (Denmark)',
  'loopia': 'Loopia (Sweden)',
  'binero': 'Binero (Sweden)',
  'surftown': 'Surftown (Denmark)',
  'papaki': 'Papaki (Greece)',
  'aruba': 'Aruba (Italy)',
  'register.it': 'Register.it (Italy)',
  'netsons': 'Netsons (Italy)',
  'serverplan': 'Serverplan (Italy)',
  'tophost': 'TopHost (Italy)',
  'gandi': 'Gandi (France)',
  'amen': 'Amen (France)',
  'lws': 'LWS (France)',
  'planethoster': 'PlanetHoster (France/Canada)',
  'infomaniak': 'Infomaniak (Switzerland)',
  'hostpoint': 'Hostpoint (Switzerland)',
  'metanet': 'Metanet (Switzerland)',
  'transip': 'TransIP (Netherlands)',
  'versio': 'Versio (Netherlands)',
  'hostnet': 'Hostnet (Netherlands)',
  'antagonist': 'Antagonist (Netherlands)',
  'pcextreme': 'PCextreme (Netherlands)',
  'combell': 'Combell (Belgium)',
  'hostbasket': 'HostBasket (Belgium)',
  'kinsta': 'Kinsta',
  'wpengine': 'WP Engine',
  
  // Asian Business Providers
  'alibaba': 'Alibaba Cloud Mail (China)',
  'aliyun': 'Alibaba Cloud (China)',
  'tencent': 'Tencent Enterprise Email (China)',
  'huawei': 'Huawei Cloud Mail (China)',
  'baidu': 'Baidu Enterprise Email (China)',
  'netease': 'NetEase Enterprise Mail (China)',
  'coremail': 'Coremail (China)',
  'richmail': 'RichMail (China)',
  'turbomail': 'TurboMail (China)',
  'winmail': 'WinMail (China)',
  'u-mail': 'U-Mail (China)',
  'eyou': 'Eyou Mail (China)',
  'naver': 'Naver Works (South Korea)',
  'kakao': 'Kakao Work (South Korea)',
  'dooray': 'Dooray (South Korea)',
  'gabia': 'Gabia (South Korea)',
  'cafe24': 'Cafe24 (South Korea)',
  'iwinv': 'iwinv (South Korea)',
  'rakuten': 'Rakuten (Japan)',
  'sakura': 'Sakura Internet (Japan)',
  'onamae': 'Onamae.com (Japan)',
  'valueserver': 'Value Server (Japan)',
  'xserver': 'Xserver (Japan)',
  'lolipop': 'Lolipop (Japan)',
  'heteml': 'Heteml (Japan)',
  'conoha': 'ConoHa (Japan)',
  'vultr': 'Vultr',
  'linode': 'Linode',
  'digitalocean': 'DigitalOcean',
  
  // Indian Business Providers
  'rediffmail': 'Rediffmail Pro (India)',
  'zohocorp': 'Zoho Corporation (India)',
  'bigrock': 'BigRock (India)',
  'hostgator.in': 'HostGator India',
  'godaddy.in': 'GoDaddy India',
  'netmagic': 'Netmagic (India)',
  'websitewelcome': 'WebsiteWelcome (India)',
  'justhost': 'JustHost (India)',
  'hostripples': 'HostRipples (India)',
  'milesweb': 'MilesWeb (India)',
  'resellerclub': 'ResellerClub (India)',
  'net4india': 'Net4India',
  'webnic': 'Webnic (Malaysia)',
  'exabytes': 'Exabytes (Malaysia)',
  'shinjiru': 'Shinjiru (Malaysia)',
  'time4vps': 'Time4VPS (Lithuania)',
  'contabo': 'Contabo (Germany)',
  
  // American Business Providers
  'networksolutions': 'Network Solutions',
  'register': 'Register.com',
  'domain': 'Domain.com',
  'hover': 'Hover',
  'dynadot': 'Dynadot',
  'enom': 'eNom',
  'tucows': 'Tucows',
  'inwx': 'INWX',
  'epik': 'Epik',
  'porkbun': 'Porkbun',
  'squarespace': 'Squarespace',
  'wix': 'Wix',
  'weebly': 'Weebly',
  'shopify': 'Shopify',
  'bigcommerce': 'BigCommerce',
  'hostwinds': 'HostWinds',
  'inmotion': 'InMotion Hosting',
  'a2hosting': 'A2 Hosting',
  'greengeeks': 'GreenGeeks',
  'fatcow': 'FatCow',
  'justhost': 'JustHost',
  'hostmonster': 'HostMonster',
  'ipage': 'iPage',
  'webhostinghub': 'Web Hosting Hub',
  'webhostingpad': 'WebHostingPad',
  'hostpapa': 'HostPapa',
  'inmotionhosting': 'InMotion Hosting',
  'liquidweb': 'Liquid Web',
  'wpx': 'WPX Hosting',
  'cloudways': 'Cloudways',
  'pantheon': 'Pantheon',
  'acquia': 'Acquia',
  
  // Australian/Oceania Providers
  'ventraip': 'VentraIP (Australia)',
  'netregistry': 'Netregistry (Australia)',
  'crazy-domains': 'Crazy Domains (Australia)',
  'zuver': 'Zuver (Australia)',
  'netorigin': 'NetOrigin (Australia)',
  'meshdigital': 'Mesh Digital (Australia)',
  'digitalpacific': 'Digital Pacific (Australia)',
  'panthur': 'Panthur (Australia)',
  'hostopia': 'Hostopia (Australia)',
  'freeparking': 'Freeparking (New Zealand)',
  'sitehost': 'SiteHost (New Zealand)',
  'webdrive': 'Webdrive (New Zealand)',
  
  // Middle East & Africa
  'etisalat': 'Etisalat (UAE)',
  'du': 'Du (UAE)',
  'stc': 'STC (Saudi Arabia)',
  'mobily': 'Mobily (Saudi Arabia)',
  'zain': 'Zain (Kuwait/Saudi)',
  'orange': 'Orange (Middle East/Africa)',
  'mtn': 'MTN (Africa)',
  'vodacom': 'Vodacom (South Africa)',
  'telkom': 'Telkom (South Africa)',
  'rain': 'Rain (South Africa)',
  'afrihost': 'Afrihost (South Africa)',
  'hetzner': 'Hetzner (South Africa)',
  'xneelo': 'Xneelo (South Africa)',
  'webhost': 'WebHost (South Africa)',
  'hostafrica': 'HostAfrica'
};

// Function to validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Function to get domain from email
function getDomainFromEmail(email) {
  return email.split('@')[1].toLowerCase();
}

// Function to identify provider by nameservers
async function identifyByNS(domain) {
  try {
    const nsRecords = await dns.resolveNs(domain);
    if (nsRecords && nsRecords.length > 0) {
      const nsRecord = nsRecords[0].toLowerCase();
      console.log(`NS records for ${domain}:`, nsRecords);
      
      for (const [pattern, provider] of Object.entries(nsPatterns)) {
        if (nsRecord.includes(pattern)) {
          return {
            provider: provider,
            nameservers: nsRecords
          };
        }
      }
      
      return {
        provider: `Custom DNS (${nsRecord})`,
        nameservers: nsRecords
      };
    }
  } catch (error) {
    console.log(`NS lookup failed for ${domain}:`, error.message);
    return null;
  }
  return null;
}

// Function to identify hosting by A record and reverse DNS
async function identifyByARecord(domain) {
  try {
    const addresses = await dns.resolve4(domain);
    if (addresses && addresses.length > 0) {
      const ip = addresses[0];
      console.log(`A record for ${domain}:`, ip);
      
      // Try reverse DNS lookup
      try {
        const hostnames = await dns.reverse(ip);
        if (hostnames && hostnames.length > 0) {
          const hostname = hostnames[0].toLowerCase();
          console.log(`Reverse DNS for ${ip}:`, hostname);
          
          // Check against hosting patterns
          for (const [pattern, provider] of Object.entries(hostingPatterns)) {
            if (hostname.includes(pattern)) {
              return {
                provider: provider,
                ip: ip,
                hostname: hostname
              };
            }
          }
          
          return {
            provider: `Custom Hosting`,
            ip: ip,
            hostname: hostname
          };
        }
      } catch (reverseError) {
        console.log(`Reverse DNS failed for ${ip}:`, reverseError.message);
      }
      
      return {
        provider: 'Unknown Hosting',
        ip: ip,
        hostname: null
      };
    }
  } catch (error) {
    console.log(`A record lookup failed for ${domain}:`, error.message);
    return null;
  }
  return null;
}

// Function to identify provider by MX records
async function identifyByMX(domain) {
  try {
    const mxRecords = await dns.resolveMx(domain);
    if (mxRecords && mxRecords.length > 0) {
      const mxDomain = mxRecords[0].exchange.toLowerCase();
      console.log(`MX records for ${domain}:`, mxRecords);
      
      for (const [pattern, provider] of Object.entries(mxPatterns)) {
        if (mxDomain.includes(pattern)) {
          return {
            provider: provider,
            mxRecords: mxRecords.map(mx => mx.exchange)
          };
        }
      }
      
      return {
        provider: `Custom Email Server (MX: ${mxDomain})`,
        mxRecords: mxRecords.map(mx => mx.exchange)
      };
    }
  } catch (error) {
    console.log(`MX lookup failed for ${domain}:`, error.message);
    return null;
  }
  return null;
}

// Main function to detect all information about the email domain
async function detectEmailProvider(email) {
  const domain = getDomainFromEmail(email);
  
  // First check direct domain match
  if (emailProviders[domain]) {
    console.log(`Identified by direct match: ${emailProviders[domain]}`);
    return {
      emailProvider: emailProviders[domain],
      identifiedBy: 'direct_match'
    };
  }
  
  // Check for subdomain matches
  for (const [providerDomain, providerName] of Object.entries(emailProviders)) {
    if (domain.endsWith('.' + providerDomain)) {
      console.log(`Identified by subdomain match: ${providerName}`);
      return {
        emailProvider: providerName,
        identifiedBy: 'subdomain_match'
      };
    }
  }
  
  // Try MX record lookup for custom domains
  const mxProvider = await identifyByMX(domain);
  if (mxProvider) {
    return {
      emailProvider: mxProvider.provider,
      mxRecords: mxProvider.mxRecords,
      identifiedBy: 'mx_records'
    };
  }
  
  // If all else fails, it's likely a custom domain
  return {
    emailProvider: `Custom Domain (${domain})`,
    identifiedBy: 'custom_domain'
  };
}

// Comprehensive detection function
async function comprehensiveDetection(email) {
  const domain = getDomainFromEmail(email);
  
  // Get MX records
  let mxRecords = [];
  try {
    const mxResults = await dns.resolveMx(domain);
    mxRecords = mxResults.map(mx => ({
      exchange: mx.exchange,
      priority: mx.priority
    }));
  } catch (error) {
    console.log(`MX lookup failed for ${domain}:`, error.message);
  }
  
  // Get nameservers
  let nameservers = [];
  try {
    nameservers = await dns.resolveNs(domain);
  } catch (error) {
    console.log(`NS lookup failed for ${domain}:`, error.message);
  }
  
  // Run all detection methods in parallel
  const [emailInfo, nsInfo, hostingInfo] = await Promise.all([
    detectEmailProvider(email),
    identifyByNS(domain),
    identifyByARecord(domain)
  ]);
  
  return {
    email: email,
    domain: domain,
    provider: emailInfo.emailProvider || 'Unknown',
    mxRecords: mxRecords,
    nameservers: nameservers,
    emailProvider: emailInfo.emailProvider || 'Unknown',
    emailDetails: emailInfo,
    dnsProvider: nsInfo ? nsInfo.provider : 'Unknown',
    dnsDetails: nsInfo || null,
    hostingProvider: hostingInfo ? hostingInfo.provider : 'Unknown',
    hostingDetails: hostingInfo || null,
    timestamp: new Date().toISOString()
  };
}

// Main route handler using query parameter
app.get('/', async (req, res) => {
  try {
    const email = req.query.email;
    
    if (!email) {
      return res.status(400).json({
        error: 'Missing email parameter',
        message: 'Please provide an email as a query parameter',
        example: 'http://localhost:3000?email=user@gmail.com',
        alternativeExample: 'http://localhost:3000/?email=user@gmail.com'
      });
    }
    
    if (!isValidEmail(email)) {
      return res.status(400).json({
        error: 'Invalid email format',
        message: 'Please provide a valid email address',
        provided: email
      });
    }
    
    const result = await comprehensiveDetection(email);
    
    // Console log the response before sending
    console.log('\n=== COMPREHENSIVE DETECTION RESPONSE ===');
    console.log(JSON.stringify(result, null, 2));
    console.log('========================================\n');
    
    res.json(result);
    
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while processing your request'
    });
  }
});

// Alternative route handler for path-based format (URL encoded)
app.get('/check/:encodedEmail', async (req, res) => {
  try {
    const encodedEmail = req.params.encodedEmail;
    const email = decodeURIComponent(encodedEmail);
    
    if (!isValidEmail(email)) {
      return res.status(400).json({
        error: 'Invalid email format',
        message: 'Please provide a valid email address',
        provided: email
      });
    }
    
    const result = await comprehensiveDetection(email);
    
    // Console log the response before sending
    console.log('\n=== PATH-BASED ENDPOINT RESPONSE ===');
    console.log(JSON.stringify(result, null, 2));
    console.log('====================================\n');
    
    res.json(result);
    
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while processing your request'
    });
  }
});

// Route to get only email provider (legacy compatibility)
app.get('/email-only', async (req, res) => {
  try {
    const email = req.query.email;
    
    if (!email) {
      return res.status(400).json({
        error: 'Missing email parameter',
        message: 'Please provide an email as a query parameter'
      });
    }
    
    if (!isValidEmail(email)) {
      return res.status(400).json({
        error: 'Invalid email format',
        message: 'Please provide a valid email address',
        provided: email
      });
    }
    
    const emailInfo = await detectEmailProvider(email);
    const domain = getDomainFromEmail(email);
    
    // Get MX records
    let mxRecords = [];
    try {
      const mxResults = await dns.resolveMx(domain);
      mxRecords = mxResults.map(mx => ({
        exchange: mx.exchange,
        priority: mx.priority
      }));
    } catch (error) {
      console.log(`MX lookup failed for ${domain}:`, error.message);
    }
    
    // Get nameservers
    let nameservers = [];
    try {
      nameservers = await dns.resolveNs(domain);
    } catch (error) {
      console.log(`NS lookup failed for ${domain}:`, error.message);
    }
    
    const response = {
      email: email,
      domain: domain,
      provider: emailInfo.emailProvider,
      mxRecords: mxRecords,
      nameservers: nameservers,
      timestamp: new Date().toISOString()
    };
    
    // Console log the response before sending
    console.log('\n=== EMAIL-ONLY ENDPOINT RESPONSE ===');
    console.log(JSON.stringify(response, null, 2));
    console.log('====================================\n');
    
    res.json(response);
    
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while processing your request'
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    message: 'Email provider and hosting detection server is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log(`Email provider and hosting detection server running on http://localhost:${port}`);
  console.log(`CORS enabled for all origins`);
  console.log(`Usage Options:`);
  console.log(`  Full detection: http://localhost:${port}?email=user@gmail.com`);
  console.log(`  Email only: http://localhost:${port}/email-only?email=user@gmail.com`);
  console.log(`  Path parameter: http://localhost:${port}/check/user%40gmail.com`);
  console.log(`Health check: http://localhost:${port}/health`);
});

module.exports = app;