<?php
// chatbot-send-message.php - Handle chatbot messages and responses
header('Content-Type: application/json');

// Include CORS configuration
require_once '../config/cors.php';

// Include database connection
require_once '../config/db.php';

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Invalid input']);
    exit;
}

$session_id = $input['session_id'] ?? '';
$user_name = $input['user_name'] ?? '';
$user_email = $input['user_email'] ?? '';
$user_phone = $input['user_phone'] ?? '';
$message = trim($input['message'] ?? '');

// Validate required fields
if (empty($session_id) || empty($message)) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

try {
    // Generate AI response based on user message
    $bot_response = generateBotResponse($message);
    
    // Save user message
    $stmt = $pdo->prepare("
        INSERT INTO chatbot_conversations 
        (session_id, user_name, user_email, user_phone, message, response, message_type, created_at) 
        VALUES (?, ?, ?, ?, ?, '', 'user', NOW())
    ");
    $stmt->execute([$session_id, $user_name, $user_email, $user_phone, $message]);
    
    // Save bot response
    $stmt = $pdo->prepare("
        INSERT INTO chatbot_conversations 
        (session_id, user_name, user_email, user_phone, message, response, message_type, created_at) 
        VALUES (?, ?, ?, ?, '', ?, 'bot', NOW())
    ");
    $stmt->execute([$session_id, $user_name, $user_email, $user_phone, $bot_response]);
    
    echo json_encode([
        'success' => true,
        'response' => $bot_response
    ]);
    
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

// Function to generate bot responses based on keywords
function generateBotResponse($message) {
    $message_lower = strtolower($message);
    

    
    // Greetings with more variations
    if (preg_match('/\b(hi|hello|hey|good morning|good afternoon|good evening|namaste|hola|greetings|hii|helo)\b/', $message_lower)) {
        $greetings = [
            "Hello! Welcome to Zonixtec.\n\nWe are India's leading software development company specializing in:\n\n CRM & ERP Solutions\n Billing & Accounting Software\n Website Development\n Mobile Applications\n AI-Powered Solutions\n\nHow can we help transform your business today?",
            
            "Hi there! Great to connect with you!\n\nZonixtec - Your Complete IT Solutions Partner \n\nWe Create:\n Custom Software for Your Business\n Professional Websites & Web Apps\n Mobile Applications (Android & iOS)\n AI & Automation Solutions\n CRM, ERP, Billing Software\n\n Office: Baner, Pune, Maharashtra\n Office Hours: Monday - Friday: 10:00 AM - 6:00 PM, 1st & 3rd Saturday: 10:00 AM - 6:00 PM\n Quick Response Time: Within 1 Day\n\nWhat brings you here today? Share your requirement or ask me anything!",
            
            "Namaste!  Welcome to Zonixtec IT Services Pvt Ltd\n\n India's Trusted Software Development Company\n Serving Businesses Across India\n\n Popular Services:\n• Ready-Made CRM/ERP Software\n• Custom Software Development\n• Professional Website Design\n• Mobile App Development\n• GST Billing Software\n• AI Chatbot & Automation\n\nHow can I help you today?"
        ];
        return $greetings[array_rand($greetings)];
    }
    
    // Services - General with more details
    if (preg_match('/\b(service|services|what do you do|what do you offer|offerings|solutions|what services)\b/', $message_lower)) {
        return " Zonixtec - Your Complete IT Solutions Partner\n\n We Transform Business Ideas Into Digital Reality!\n\n Our Core Services:\n\n1️⃣ CRM Solutions\n   • Lead & Customer Management\n   • Sales Pipeline Tracking\n   • Automated Follow-ups\n   • WhatsApp Integration\n   • Performance Analytics\n\n2️⃣ ERP Software\n   • Complete Business Management\n   • Inventory & Purchase Management\n   • Production Planning\n   • Multi-location Support\n   • Financial Management\n   • GST Compliance\n\n3️⃣ Billing Software\n   • GST Invoice Generation\n   • Inventory Management\n   • Payment Tracking\n   • Barcode Support\n   • Multiple Tax Rates\n   • Auto Backup\n\n4️⃣ Website Development\n   • Business Websites\n   • E-commerce Portals\n   • Educational Platforms\n   • Booking Portals\n   • Custom Web Applications\n   • Mobile-Responsive Design\n\n5️⃣ Mobile Apps\n   • Android Applications\n   • iOS Applications\n   • Cross-Platform Apps\n   • E-commerce Apps\n   • Service Booking Apps\n   • Social & Utility Apps\n\n6️⃣ AI Solutions\n   • AI Chatbots\n   • Business Automation\n   • WhatsApp Bots\n   • Predictive Analytics\n   • Process Automation\n   • Smart Recommendations\n\n7️⃣ Cloud Solutions\n   • Cloud Hosting\n   • Cloud Migration\n   • Data Backup\n   • Remote Access\n\n8️⃣ Digital Services\n   • UI/UX Design\n   • Logo & Branding\n   • Digital Marketing\n   • SEO Optimization\n\n Why Choose Zonixtec?\n\n✅ Happy Clients Across India\n✅ Projects Successfully Delivered\n✅ Industries Served\n✅ On-Time Delivery Record\n✅ Client Satisfaction Rate\n✅ Affordable & Transparent Solutions\n✅ Demo Available\n\n\n🕒 Working Hours:\nMonday - Friday: 10:00 AM - 6:00 PM  \n 1st and 3rd Saturday:10:00 AM - 6:00 PM\n\n Our Clients Include:\n• Retail Businesses\n• Healthcare Providers\n• Educational Institutions\n• Manufacturing Companies\n• Real Estate Agencies\n• Restaurants & Hotels\n• And Many More!\n\n🎯 Ready to Grow Your Business?\n\nWhatsApp: +91 9209670926 (Quick Response In Working Hours)\nEmail: support@office.zonixtec.com\n\n\nHow can I help you today? 😊";
    }
    
    // AI Chatbot specific
    if (preg_match('/\b(ai chatbot|chatbot development|whatsapp bot|website chatbot)\b/i', $message_lower)) {
        return "AI Chatbot Development\n\nIntelligent chatbot solutions for customer support automation. Deploy on your website, WhatsApp, or Facebook to handle customer queries 24/7 automatically.\n\nKey Features:\n- Natural language understanding\n- Automated responses\n- Multi-language support\n- Integration with your systems\n- WhatsApp Business API\n- Lead capture\n- Analytics dashboard\n- Human handoff option\n\\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // Business Automation specific
    if (preg_match('/\b(business automation|process automation|workflow automation)\b/i', $message_lower)) {
        return "Business Process Automation\n\nAutomate repetitive tasks and streamline your business workflows. Save time and reduce errors with intelligent automation solutions for invoice processing, data entry, and reporting.\n\nKey Features:\n- Invoice processing automation\n- Data entry automation\n- Email automation\n- Report generation\n- Workflow automation\n- Integration with existing systems\n- Custom automation rules\n- Analytics and monitoring\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // AI Services
    if (preg_match('/\b(ai|artificial intelligence|machine learning|ml|deep learning|nlp|computer vision|automation)\b/', $message_lower)) {
        return "AI-Powered Solutions for Modern Businesses\n\nTransform Your Business with Artificial Intelligence!\n\nAI Chatbot Development\n- WhatsApp Bot\n- Website Chatbot\n- Customer Support Automation\n- Automated Responses\n\nBusiness Automation\n- Invoice Processing\n- Data Entry Automation\n- Email Automation\n- Report Generation\n\nAI Features for Your App/\n- Smart Search\n- Recommendation Engine\n- Face Recognition\n- Voice Commands\n- Predictive Analytics\n\nIndustry-Specific AI:\n- Healthcare - Patient Management\n- Finance - Fraud Detection\n- Retail - Demand Forecasting\n- Education - Learning Analytics\n\nPopular AI Solutions:\n- Chatbot Integration\n- Business Process Automation\n- Custom AI Solutions\n\nBenefits:\n- Save Time on Repetitive Tasks\n- Automated Customer Service\n- Reduce Operational Costs\n- Improve Customer Satisfaction\n\nLet's Automate Your Business!\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com\n\nWhat process would you like to automate?";
    }
    
    // Custom Software
    if (preg_match('/\b(custom software|software development|bespoke|tailored solution|software|development)\b/', $message_lower)) {
        return " Custom Software Development - Built Exactly for Your Business\n\nWhy Choose Custom Software?\n  Tailored to Your Workflow\n Competitive Advantage\n Scalable & Future-Ready\n Complete Ownership\n\n Our Custom Solutions:\n\n Enterprise Business Software\n• Multi-branch Management\n• Role-based Access Control\n• Custom Workflows & Reports\n• Integration with Existing Systems\n\n Industry-Specific Software\n•  Hospital Management System\n•  School Management Software\n• Retail POS Systems\n•  Manufacturing ERP\n•  Real Estate CRM\n•  Logistics Management\n\n API Development & Integration\n• Payment Gateway Integration\n• SMS/WhatsApp API\n• Third-party Software Integration\n• RESTful API Development\n\n Legacy System Modernization\n• Convert Old Software to Web/Mobile\n• Database Migration\n• UI/UX Redesign\n\n What's Included:\n Source Code Ownership\n Complete Documentation\n User Training (Online/Offline)\n 12 Months Support\n\n We Guarantee:\n• On-time Delivery\n• Quality Assurance\n• Data Security\n• 100% Client Satisfaction\n\n Success Stories:\n Proven Track Record\n 98% Client Satisfaction\n Serving 20+ Industries\n\nLet's Build Your Dream Software!\n\n Schedule Consultation:\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com\n\nShare Your Requirements:\n• What problem are you solving?\n• Current process";
    }
    
    // Mobile App Development - Main Service
    if (preg_match('/\b(mobile|mobile app|ios|android|app|application)\b/', $message_lower)) {
        return "Mobile App Development Services\n\nTransform Your Business Idea into a Powerful Mobile App!\n\nAndroid App Development\n- Native Android Apps\n- Play Store Publishing\n- Push Notifications\n- Payment Gateway Integration\n\niOS App Development\n- Native iOS Apps\n- App Store Publishing\n- Apple Pay Integration\n\nCross-Platform Apps\n- Works on Android + iOS both\n- Single Codebase\n- Cost-Effective Solution\n\nPopular App Types We Build:\n- E-commerce Apps\n- Taxi/Delivery Apps\n- Educational Apps\n- Healthcare Apps\n- Food Ordering Apps\n- Fintech Apps\n- Social Networking Apps\n\nFeatures Included:\n- User & Admin Panel\n- Real-time Notifications\n- Payment Gateway (Razorpay/Paytm)\n- GPS/Location Services\n- Chat/Support System\n- Analytics Dashboard\n\n\nReady to Launch Your App?\nEmail: support@office.zonixtec.com\nWhatsApp: +91 9209670926\n\n";
    }
    
    // Cloud Hosting specific
    if (preg_match('/\b(cloud hosting|web hosting|website hosting)\b/i', $message_lower)) {
        return "Cloud Hosting Services\n\nSecure and reliable cloud hosting for your websites and applications with 99.9% uptime, fast loading speed, and automatic backups. Perfect for businesses of all sizes.\n\nKey Features:\n- 99.9% uptime guarantee\n- Fast SSD storage\n- SSL certificate included\n- Daily automatic backups\n- 24/7 server monitoring\n- Scalable resources\n- Email accounts included\n- Technical support\n\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // Cloud Migration specific
    if (preg_match('/\b(cloud migration|migrate to cloud|move to cloud)\b/i', $message_lower)) {
        return "Cloud Migration Services\n\nSeamlessly migrate your business systems and data to the cloud with zero downtime. We handle the complete migration process ensuring data security and business continuity.\n\nKey Features:\n- Zero downtime migration\n- Data security guaranteed\n- Complete data transfer\n- Testing and validation\n- Team training\n- Post-migration support\n- Backup and recovery setup\n- Performance optimization\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // Cloud Solutions
    if (preg_match('/\b(cloud|aws|azure|google cloud|gcp|cloud computing|server)\b/', $message_lower)) {
        return "Cloud Solutions - Secure, Scalable & Cost-Effective\n\nWhy Move to Cloud?\nAccess from Anywhere, Anytime\nReduced IT Infrastructure Cost\nAutomatic Backups\n99.9% Uptime Guarantee\nEasy Scalability\nEnhanced Security\n\nOur Cloud Services:\n\nCloud-Based Software Hosting\n- Host Your CRM/ERP on Cloud\n- Multi-User Access\n- Real-time Synchronization\n\nWebsite Cloud Hosting\n- 99.9% Uptime\n- Fast Loading Speed\n- SSL Certificate Included\n- Daily Backups\n\nCloud Migration Services\n- Migrate from Local to Cloud\n- Zero Downtime Migration\n- Data Security Guaranteed\n\nCloud Storage Solutions\n- Secure File Storage\n- Team Collaboration\n- Version Control\n- Access from Any Device\n\nCloud Platforms We Work With:\n- Amazon AWS\n- Microsoft Azure\n- Google Cloud Platform (GCP)\n- DigitalOcean\n- Custom Private Cloud\n\nSecurity Features:\n- 256-bit Encryption\n- DDoS Protection\n- Firewall Protection\n- Regular Security Updates\n- Data Center in India\n\nPerfect For:\n- Remote Teams\n- Multi-branch Businesses\n- Growing Companies\n- Data-Intensive Operations\n\nReady to Go Cloud?\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com\n\nTell me:\n- What do you want to host?\n- How many users?\n- Storage requirement?\n\nI'll recommend the perfect cloud solution!";
    }
    
    // CRM Software specific
    if (preg_match('/\b(crm software|crm system|customer relationship management|lead management software)\b/i', $message_lower)) {
        return "CRM Software\n\nOur CRM system helps you manage leads, customers, and sales pipeline effectively. Track customer interactions, automate follow-ups, and boost your sales performance with intelligent analytics.\n\nKey Features:\n- Lead and customer management\n- Sales pipeline tracking\n- Automated follow-up reminders\n- WhatsApp integration\n- Performance analytics and reports\n- Task and activity management\n- Mobile access\n- Customizable workflows\n\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // ERP Software specific
    if (preg_match('/\b(erp software|erp system|enterprise resource planning|business management software)\b/i', $message_lower)) {
        return "ERP Software\n\nComplete business management solution covering inventory, purchase, sales, production, finance, and GST compliance. Streamline your entire business operations in one integrated system.\n\nKey Features:\n- Inventory management\n- Purchase and sales tracking\n- Production planning\n- Financial management\n- Multi-location support\n- GST compliance\n- Reports and analytics\n- User role management\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // HRMS Software specific
    if (preg_match('/\b(hrms software|hrms system|hr management|payroll software|attendance system)\b/i', $message_lower)) {
        return "HRMS Software\n\nComprehensive HR management system for attendance tracking, leave management, payroll processing, and employee self-service. Automate your HR operations and focus on your people.\n\nKey Features:\n- Attendance tracking\n- Leave management\n- Payroll processing\n- Employee self-service portal\n- Performance management\n- Document management\n- Reports and analytics\n- Mobile app access\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // CRM/ERP - Main Service
    if (preg_match('/\b(crm|erp|hrms|enterprise|management system|business software)\b/', $message_lower)) {
        return "CRM & ERP Solutions - Our Flagship Services\n\nCRM System Features:\n- Lead & Customer Management\n- Sales Pipeline Tracking\n- Automated Follow-ups\n- Performance Analytics\n- WhatsApp Integration\n\nERP System Features:\n- Inventory Management\n- Purchase & Sales Tracking\n- Production Planning\n- Financial Management\n- Multi-location Support\n- GST Compliance\n\nHRMS Features:\n- Attendance & Payroll\n- Leave Management\n- Employee Self-Service Portal\n\nFeatures:\nDemo Available\nCustomized for Indian Businesses\nScalable Solutions\n\nWant to see it in action?\nBook Demo: support@office.zonixtec.com\nOr share your business type & I'll recommend the best solution!";
    }
    
    // GST Billing Software specific
    if (preg_match('/\b(gst billing|gst software|gst invoice|gstin software)\b/i', $message_lower)) {
        return "GST Billing Software\n\nGST-compliant billing and invoicing software for Indian businesses. Generate GST invoices, manage inventory, track payments, and handle all tax requirements seamlessly.\n\nKey Features:\n- GST invoice generation\n- CGST, SGST, IGST support\n- E-way bill generation\n- GSTR reports\n- Inventory management\n- Payment tracking\n- Barcode support\n- Thermal printer compatibility\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // POS System specific
    if (preg_match('/\b(pos system|point of sale|retail pos|pos software)\b/i', $message_lower)) {
        return "POS System\n\nComplete point-of-sale solution for retail stores with billing, inventory, and customer management. Support for barcode scanning, thermal printing, and multiple payment methods.\n\nKey Features:\n- Quick billing interface\n- Barcode scanning\n- Inventory tracking\n- Customer management\n- Payment methods support\n- Day-end reports\n- Thermal printer support\n- Offline mode\n\n\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
    }
    
    // Billing Software
    if (preg_match('/\b(billing|invoice|invoicing|accounting|gst|tally)\b/', $message_lower)) {
        return "Billing & Accounting Software\n\nGST-Compliant Billing Solution for Indian Businesses!\n\nKey Features:\n- GST Invoice Generation (GSTIN Ready)\n- Multiple Tax Rates (CGST, SGST, IGST)\n- Inventory Management\n- Purchase & Sales Reports\n- Party Ledger & Payment Tracking\n- Barcode Scanning\n- Thermal Printer Support\n- E-way Bill Generation\n- Auto Backup\n- Multi-User Support\n\nPerfect For:\n- Retail Shops\n- Wholesale Businesses\n- Manufacturing Units\n- Restaurants\n- Medical Stores\n- Grocery Stores\n\nAvailable Versions:\n- Basic Version (One-time payment)\n- Professional (Unlimited features)\n- Cloud Version (Annual subscription)\n\nInclusions:\n- Installation & Training\n- Updates included\n- Technical Support\n- Data Migration from Excel/Tally\n\nDemo Available!\n\nGet Started Today:\nCall/WhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com\n\nTell me your business type for personalized recommendation!";
    }
    
  // Pricing / Quote
if (preg_match('/\b(price|pricing|cost|quote|quotation|budget|how much|charges|fees)\b/', $message_lower)) {
    return " Pricing & Quotation Information\n\n"
    . "Our pricing depends on your exact requirements. Since every project is different, we provide customized quotations based on your needs.\n\n"
    . " For Pricing & Complete Quotation, Please Connect With Our Team:\n"
    . "WhatsApp: +91 9209670926\n"
    . "Email: support@office.zonixtec.com\n\n"
    . "Share your requirements with us, and our team will prepare a suitable quotation for you.";
}

    // Contact Information with Office Address
    if (preg_match('/\b(contact|reach|email|phone|address|location|office|call|whatsapp|connect|talk|discuss|meet|visit)\b/', $message_lower)) {
        return " Connect With Zonixtec - We're Here to Help!\n\n Quick Contact Options:\n\n WhatsApp (Instant Response In Working Hours):\n+91 9209670926\n\n Email Us:\n• Support: support@office.zonixtec.com\n\n Call Us:\n+91 9209670926\n\n Visit Our Office:\n\nZonixtec IT Services Pvt Ltd\n Our Location:\n2nd Floor, Vasukamal Express,\nRohan Sehar Ln, Pan Card Club Rd,\nbehind Beverly Hills Society,\nSamarth Colony, Baner 411069,\nPune, Maharashtra, India\n\n Working Hours:\n• Monday - Friday: 10:00 AM - 6:00 PM\n• 1st & 3rd Saturday: 10:00 AM - 6:00 PM\n• 2nd, 4th Saturday & Sunday: Closed\n\n Best Time to Visit:\n• Morning: 10:00 AM - 1:00 PM\n• Evening: 2:00 PM - 6:00 PM\n\n For Office Visit:\n• Please book appointment in advance\n• Call/WhatsApp: +91 9209670926\n• We'll arrange consultation";
    }
    
    // Support/Help with comprehensive details
    if (preg_match('/\b(problem|issue|error|not working|help|support|assistance|fix|troubleshoot|bug)\b/', $message_lower)) {
        return " Zonixtec Technical Support - We're Here to Help!\n\n Get Instant Support - Your Success is Our Priority!\n\n For Urgent Issues:\n\n Email Support:\nsupport@office.zonixtec.com ";
    }
    
    // Thank you
    if (preg_match('/\b(thank|thanks|appreciate)\b/', $message_lower)) {
        return "You're welcome!  Is there anything else I can help you with? Feel free to ask any questions about our services!";
    }
    
    // Goodbye with warm message
    if (preg_match('/\b(bye|goodbye|see you|later|tata|exit|close|gtg|gotta go)\b/', $message_lower)) {
        return " Thank You for Connecting with Zonixtec!\n\nBefore you go...\n\n Special Offer for You:\nMention this chat & get % OFF on your first project!\n*(Valid for  days)*\n\n Save Our Contact:\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com\nWebsite: www.zonixtec.com\n\n Office Address:\nZonixtec IT Services PVT LTD\n2nd Floor, Vasukamal Express, Rohan Sehar Ln\nPan Card Club Rd, behind Beverly Hills Society\nSamarth Colony, Baner\nPune, Maharashtra, India\n\n Working Hours:\nMonday - Friday: 10:00 AM - 6:00 PM, 1st & 3rd Saturday: 10:00 AM - 6:00 PM\nSunday: Closed\n\n Quick Actions:\n• Share your requirement via WhatsApp\n• Schedule demo\n• Get instant quote\n• Book consultation\n\n We're Just a Message Away!\n• Average response time:  minutes\n• Available: Monday - Friday: 10:00 AM - 6:00 PM, 1st & 3rd Saturday: 10:00 AM - 6:00 PM\n• Emergency support: Available for AMC clients\n\n Let's Build Something Amazing Together!\n\nHave a great day! \nWe look forward to working with you! \n\n*(You can return anytime - this chat is always open)*";
    }
    
    
    // Support/Help
    if (preg_match('/\b(problem|issue|error|not working|help|support|assistance|fix)\b/', $message_lower)) {
        return "If you're having any issue, please mail us at support@office.zonixtec.com";
    }
    
    // Thank you with warm responses
    if (preg_match('/\b(thank|thanks|appreciate|धन्यवाद|thanku|thnks|thankyou|ty)\b/', $message_lower)) {
        $thanks_responses = [
            "You're most welcome! \n\nIt's our pleasure to help you!\n\nBefore you go:\n Have you checked our pricing?\n\n Any other questions?\n\nQuick Save Contacts:\n WhatsApp: +91 9209670926\n Email: support@office.zonixtec.com\n\n\n Office Address:\nZonixtec IT Services PVT LTD\n2nd Floor, Vasukamal Express, Rohan Sehar Ln\nPan Card Club Rd, Baner\nPune, Maharashtra, India\n\n Working Hours:\nMonday - Friday: 10:00 AM - 6:00 PM, 1st & 3rd Saturday: 10:00 AM - 6:00 PM\n\n Special Offer Alert!\nMention this chat & get % OFF on your first project!\nValid for  days!\n\nWe're always here to help!\nFeel free to reach out anytime! ",
            
            "My pleasure!  Happy to help!\n\n Your satisfaction is our success!\n\n Need anything else?\n• Get instant quote\n• Book demo\n• Discuss your project\n• Technical support\n\n Connect Anytime:\nWhatsApp: +91 9209670926 (Save this!)\nEmail: support@office.zonixtec.com\n\n Office Hours:\nMonday - Saturday\n: AM - : PM\n\n Exclusive for You:\nWe look forward to working with you!",
            
            "You're very welcome! \n\nAlways happy to assist you!\n\n Ready to Start Your Project?\n\n Next Steps:\n Share your requirements via WhatsApp\n Get quote within  hours\n Book demo or consultation (FREE)\n Discuss & finalize\n Start building! \n\n Quick Contact:\n+ (WhatsApp - Fastest)\nsupport@office.zonixtec.com\n\n Why Choose Us:\n  Happy Clients\n % On-Time Delivery\n Affordable Pricing\n Quality Guaranteed\n  Months Support\n\n Office Hours:\nMonday - Friday: 10:00 AM - 6:00 PM, 1st & 3rd Saturday: 10:00 AM - 6:00 PM\n\nStay connected! We're just a message away! "
        ];
        return $thanks_responses[array_rand($thanks_responses)];
    }
    
    // Default response with more helpful info
    return "I'm here to help you with Zonixtec services!\n\nI can provide information about:\n\nWebsites:\n- Hospital websites\n- Restaurant websites\n- Real Estate websites\n- E-commerce websites\n- School/College websites\n- Business websites\n\nSoftware Solutions:\n- CRM software\n- ERP software\n- HRMS software\n- GST Billing software\n- POS systems\n\nMobile Apps:\n- Android apps\n- iOS apps\n- E-commerce apps\n- Food delivery apps\n\nOther Services:\n- AI Chatbot\n- Business Automation\n- Cloud Hosting\n- Cloud Migration\n\nYou can also ask about:\n- Pricing & quotes\n- Demo booking\n- Contact details\n- Technologies we use\n- Our portfolio\n\nJust type what you're looking for!\n\n\nQuick Contact:\nWhatsApp: +91 9209670926\nEmail: support@office.zonixtec.com";
}
