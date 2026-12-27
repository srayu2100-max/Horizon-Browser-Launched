// Every text of Horizon in five languages, one line each: English | Lao | Thai | French | Chinese
// {0} and {1} stand for names and numbers. To correct a translation, change it here; the English part must stay as it is.
(function (root) {
const LINES = `
Apps|ແອັບ|แอป|Applis|应用
Browser|ບຣາວເຊີ|เบราว์เซอร์|Navigateur|浏览器
Settings|ການຕັ້ງຄ່າ|การตั้งค่า|Réglages|设置
Your apps|ແອັບຂອງທ່ານ|แอปของคุณ|Vos applis|您的应用
Rooms and bookings|ຫ້ອງພັກ ແລະ ການຈອງ|ห้องพักและการจอง|Chambres et réservations|客房与预订
Check in, check out, reservations|ເຊັກອິນ, ເຊັກເອົາ, ການຈອງ|เช็กอิน เช็กเอาต์ การจอง|Arrivées, départs, réservations|入住、退房、预订
Tickets|ໃບແຈ້ງວຽກ|ใบแจ้งงาน|Demandes|工单
Housekeeping and repairs|ແມ່ບ້ານ ແລະ ການສ້ອມແປງ|แม่บ้านและงานซ่อม|Ménage et réparations|客房清洁与维修
Restaurant and bar|ຮ້ານອາຫານ ແລະ ບາ|ร้านอาหารและบาร์|Restaurant et bar|餐厅与酒吧
Tables, orders and payment|ໂຕະ, ການສັ່ງ ແລະ ການຊຳລະ|โต๊ะ ออเดอร์ และการชำระเงิน|Tables, commandes et paiement|餐桌、点单和付款
Events and sales|ງານຈັດລ້ຽງ ແລະ ການຂາຍ|งานจัดเลี้ยงและการขาย|Événements et ventes|活动与销售
Banquets, groups and function rooms|ງານລ້ຽງ, ກຸ່ມ ແລະ ຫ້ອງປະຊຸມ|งานเลี้ยง กลุ่ม และห้องจัดงาน|Banquets, groupes et salles|宴会、团队和会议厅
People|ພະນັກງານ|บุคลากร|Personnel|人员
Staff|ພະນັກງານ|พนักงาน|Employés|员工
Staff, shifts and leave|ພະນັກງານ, ກະ ແລະ ວັນພັກ|พนักงาน กะ และวันลา|Employés, horaires et congés|员工、班次和休假
My work|ວຽກຂອງຂ້ອຍ|งานของฉัน|Mon travail|我的工作
Shifts, leave and payslips|ກະ, ວັນພັກ ແລະ ໃບເງິນເດືອນ|กะ วันลา และสลิปเงินเดือน|Horaires, congés et bulletins de paie|班次、休假和工资单
Training|ການຝຶກອົບຮົມ|การอบรม|Formation|培训
Classes and certificates|ຫ້ອງຮຽນ ແລະ ໃບຢັ້ງຢືນ|คลาสเรียนและใบรับรอง|Cours et certificats|课程与证书
Hiring|ການຮັບສະໝັກງານ|การรับสมัครงาน|Recrutement|招聘
Open jobs and applicants|ຕຳແໜ່ງວ່າງ ແລະ ຜູ້ສະໝັກ|ตำแหน่งว่างและผู้สมัคร|Postes ouverts et candidats|职位与应聘者
Accounts|ບັນຊີ|บัญชี|Comptabilité|会计
Ledger, invoices and reports|ບັນຊີແຍກປະເພດ, ໃບເກັບເງິນ ແລະ ລາຍງານ|บัญชีแยกประเภท ใบแจ้งหนี้ และรายงาน|Grand livre, factures et rapports|总账、发票和报表
Payroll|ເງິນເດືອນ|เงินเดือน|Paie|工资
Pay runs and payslips|ການຈ່າຍເງິນເດືອນ ແລະ ໃບເງິນເດືອນ|รอบจ่ายเงินเดือนและสลิป|Cycles de paie et bulletins|发薪与工资单
Tax|ພາສີ|ภาษี|Impôts|税务
Tax, social security, provident fund|ພາສີ, ປະກັນສັງຄົມ, ກອງທຶນສຳຮອງ|ภาษี ประกันสังคม กองทุนสำรองเลี้ยงชีพ|Impôts, sécurité sociale, prévoyance|税务、社保、公积金
Quotations|ໃບສະເໜີລາຄາ|ใบเสนอราคา|Devis|报价单
Offers, customers and invoices|ຂໍ້ສະເໜີ, ລູກຄ້າ ແລະ ໃບເກັບເງິນ|ข้อเสนอ ลูกค้า และใบแจ้งหนี้|Offres, clients et factures|报价、客户和发票
Buying and stock|ການຊື້ ແລະ ສິນຄ້າໃນສາງ|จัดซื้อและสต็อก|Achats et stock|采购与库存
Orders, suppliers and stock counts|ການສັ່ງຊື້, ຜູ້ສະໜອງ ແລະ ການນັບສາງ|ใบสั่งซื้อ ผู้ขาย และการนับสต็อก|Commandes, fournisseurs et inventaires|订单、供应商和盘点
Charts|ຕາຕະລາງກຣາບ|กราฟ|Graphiques|图表
Sales and money at a glance|ຍອດຂາຍ ແລະ ເງິນ ເບິ່ງໄດ້ໄວ|ยอดขายและเงินในหน้าเดียว|Ventes et finances en un coup d'œil|销售与资金一目了然
Projects|ໂຄງການ|โครงการ|Projets|项目
Tasks and timeline|ວຽກ ແລະ ກຳນົດເວລາ|งานและไทม์ไลน์|Tâches et calendrier|任务与时间线
Sign documents|ເຊັນເອກະສານ|เซ็นเอกสาร|Signer des documents|签署文件
Forms and signatures|ແບບຟອມ ແລະ ລາຍເຊັນ|แบบฟอร์มและลายเซ็น|Formulaires et signatures|表格与签名
My files|ໄຟລ໌ຂອງຂ້ອຍ|ไฟล์ของฉัน|Mes fichiers|我的文件
Your own files in Talio|ໄຟລ໌ຂອງທ່ານເອງໃນ Talio|ไฟล์ของคุณใน Talio|Vos propres fichiers dans Talio|您在 Talio 中的文件
Identity check|ກວດສອບຕົວຕົນ|ตรวจสอบตัวตน|Contrôle d'identité|身份核验
Check who a person is|ກວດວ່າຄົນນັ້ນແມ່ນໃຜ|ตรวจว่าเป็นใคร|Vérifier l'identité d'une personne|核实身份
Music|ເພງ|เพลง|Musique|音乐
Zones and playlists|ໂຊນ ແລະ ລາຍການເພງ|โซนและเพลย์ลิสต์|Zones et listes de lecture|区域与播放列表
Remote help|ຊ່ວຍເຫຼືອທາງໄກ|ช่วยเหลือทางไกล|Aide à distance|远程协助
Help staff on their computers|ຊ່ວຍພະນັກງານທາງຄອມພິວເຕີ|ช่วยพนักงานบนคอมพิวเตอร์|Aider les employés sur leur ordinateur|远程帮助员工电脑
Get help|ຂໍຄວາມຊ່ວຍເຫຼືອ|ขอความช่วยเหลือ|Obtenir de l'aide|获取帮助
Report a problem|ແຈ້ງບັນຫາ|แจ้งปัญหา|Signaler un problème|报告问题
Users and security|ຜູ້ໃຊ້ ແລະ ຄວາມປອດໄພ|ผู้ใช้และความปลอดภัย|Utilisateurs et sécurité|用户与安全
People, roles, hotels, businesses|ຄົນ, ສິດ, ໂຮງແຮມ, ທຸລະກິດ|บุคคล สิทธิ์ โรงแรม ธุรกิจ|Personnes, rôles, hôtels, entreprises|人员、角色、酒店、企业
Mail service|ບໍລິການອີເມວ|บริการอีเมล|Service de messagerie|邮件服务
Email that Talio sends|ອີເມວທີ່ Talio ສົ່ງ|อีเมลที่ Talio ส่ง|Les e-mails envoyés par Talio|Talio 发送的邮件
Licences|ໃບອະນຸຍາດ|ใบอนุญาต|Licences|许可证
Customers and their plans|ລູກຄ້າ ແລະ ແພັກເກດ|ลูกค้าและแพ็กเกจ|Clients et leurs formules|客户与套餐
Till|ເຄື່ອງຂາຍ|เครื่องขาย|Caisse|收银
Sell, take payment, close the day|ຂາຍ, ຮັບເງິນ, ປິດຍອດປະຈຳວັນ|ขาย รับเงิน ปิดยอดประจำวัน|Vendre, encaisser, clôturer la journée|销售、收款、日结
Service desk|ສູນບໍລິການ|ศูนย์บริการ|Service d'assistance|服务台
Tickets between departments|ໃບແຈ້ງວຽກລະຫວ່າງພະແນກ|ใบแจ้งงานระหว่างแผนก|Demandes entre services|部门间工单
Hotel work|ວຽກໂຮງແຮມ|งานโรงแรม|Travail de l'hôtel|酒店工作
Daily work|ວຽກປະຈຳວັນ|งานประจำวัน|Travail quotidien|日常工作
Money and supply|ການເງິນ ແລະ ການຈັດຊື້|การเงินและจัดซื้อ|Finances et achats|财务与采购
You used this last|ທ່ານໃຊ້ອັນນີ້ຫຼ້າສຸດ|คุณใช้อันนี้ล่าสุด|Utilisé en dernier|上次使用
Start here|ເລີ່ມທີ່ນີ້|เริ่มที่นี่|Commencez ici|从这里开始
Other apps|ແອັບອື່ນ|แอปอื่น|Autres applis|其他应用
Talio start page|ໜ້າເລີ່ມຕົ້ນ Talio|หน้าเริ่มต้น Talio|Page d'accueil Talio|Talio 起始页
Nothing here has that name.|ບໍ່ມີຊື່ນັ້ນຢູ່ທີ່ນີ້.|ไม่มีชื่อนั้นที่นี่|Rien ne porte ce nom ici.|这里没有该名称。
There is no company here yet. Add the first one in Users and security.|ຍັງບໍ່ມີບໍລິສັດ. ເພີ່ມອັນທຳອິດໃນ ຜູ້ໃຊ້ ແລະ ຄວາມປອດໄພ.|ยังไม่มีบริษัท เพิ่มบริษัทแรกในผู้ใช้และความปลอดภัย|Aucune entreprise pour l'instant. Ajoutez la première dans Utilisateurs et sécurité.|还没有公司。请在“用户与安全”中添加第一家。
Your role does not open any module yet. Ask your administrator.|ສິດຂອງທ່ານຍັງເປີດໂມດູນບໍ່ໄດ້. ກະລຸນາຖາມຜູ້ດູແລ.|สิทธิ์ของคุณยังเปิดโมดูลไม่ได้ กรุณาถามผู้ดูแล|Votre rôle n'ouvre encore aucun module. Demandez à votre administrateur.|您的角色尚不能打开任何模块。请联系管理员。
Getting your modules...|ກຳລັງໂຫຼດໂມດູນຂອງທ່ານ...|กำลังโหลดโมดูลของคุณ...|Chargement de vos modules...|正在获取您的模块...
Find a module, page or app|ຊອກຫາໂມດູນ, ໜ້າ ຫຼື ແອັບ|ค้นหาโมดูล หน้า หรือแอป|Chercher un module, une page ou une appli|查找模块、页面或应用
All pages|ທຸກໜ້າ|ทุกหน้า|Toutes les pages|所有页面
Pages|ໜ້າ|หน้า|Pages|页面
1 page|1 ໜ້າ|1 หน้า|1 page|1 个页面
{0} pages|{0} ໜ້າ|{0} หน้า|{0} pages|{0} 个页面
{0} waiting in Talio|{0} ລາຍການລໍຖ້າໃນ Talio|{0} รายการรออยู่ใน Talio|{0} en attente dans Talio|Talio 中有 {0} 项待处理
That page did not open. Your role may have changed, or another page is open full screen.|ໜ້ານັ້ນບໍ່ເປີດ. ສິດຂອງທ່ານອາດປ່ຽນແລ້ວ ຫຼື ມີໜ້າອື່ນເປີດເຕັມຈໍ.|หน้านั้นไม่เปิด สิทธิ์ของคุณอาจเปลี่ยนไป หรือมีหน้าอื่นเปิดเต็มจออยู่|Cette page ne s'est pas ouverte. Votre rôle a peut-être changé, ou une autre page est en plein écran.|该页面未打开。您的角色可能已更改，或有其他页面正全屏显示。
Hotels|ໂຮງແຮມ|โรงแรม|Hôtels|酒店
Businesses|ທຸລະກິດ|ธุรกิจ|Entreprises|企业
All hotels|ທຸກໂຮງແຮມ|ทุกโรงแรม|Tous les hôtels|所有酒店
All businesses|ທຸກທຸລະກິດ|ทุกธุรกิจ|Toutes les entreprises|所有企业
Property|ສະຖານທີ່|สถานที่|Établissement|物业
All hotels and businesses · Developer|ທຸກໂຮງແຮມ ແລະ ທຸລະກິດ · Developer|ทุกโรงแรมและธุรกิจ · Developer|Tous les hôtels et entreprises · Developer|所有酒店和企业 · Developer
There is no internet. The modules open again when it is back.|ບໍ່ມີອິນເຕີເນັດ. ໂມດູນຈະເປີດໄດ້ອີກເມື່ອອິນເຕີເນັດກັບມາ.|ไม่มีอินเทอร์เน็ต โมดูลจะเปิดได้อีกเมื่ออินเทอร์เน็ตกลับมา|Pas d'internet. Les modules s'ouvriront à nouveau à son retour.|没有网络。网络恢复后可再次打开模块。
You are already signed in, {0}.|ທ່ານເຂົ້າສູ່ລະບົບແລ້ວ, {0}.|คุณเข้าสู่ระบบแล้ว {0}|Vous êtes déjà connecté, {0}.|{0}，您已登录。
Change my password|ປ່ຽນລະຫັດຜ່ານຂອງຂ້ອຍ|เปลี่ยนรหัสผ่านของฉัน|Changer mon mot de passe|更改我的密码
My passkeys|ພາສຄີຂອງຂ້ອຍ|พาสคีย์ของฉัน|Mes clés d'accès|我的通行密钥
Company sign-in|ການເຂົ້າລະບົບຂອງບໍລິສັດ|การเข้าสู่ระบบของบริษัท|Connexion de l'entreprise|公司登录
Switch Role|ປ່ຽນບົດບາດ|สลับบทบาท|Changer de rôle|切换角色
Your account|ບັນຊີຂອງທ່ານ|บัญชีของคุณ|Votre compte|您的账户
Sign in with internet|ເຂົ້າລະບົບດ້ວຍອິນເຕີເນັດ|เข้าสู่ระบบผ่านอินเทอร์เน็ต|Se connecter avec internet|联网登录
There is still no internet|ຍັງບໍ່ມີອິນເຕີເນັດ|ยังไม่มีอินเทอร์เน็ต|Toujours pas d'internet|仍然没有网络
An app is open full screen in Talio Enterprise. Close it there, then choose this again.|ມີແອັບເປີດເຕັມຈໍໃນ Talio Enterprise. ປິດມັນກ່ອນ, ແລ້ວເລືອກອີກຄັ້ງ.|มีแอปเปิดเต็มจอใน Talio Enterprise ปิดก่อน แล้วเลือกอีกครั้ง|Une appli est ouverte en plein écran dans Talio Enterprise. Fermez-la, puis réessayez.|Talio Enterprise 中有应用正在全屏打开。请先关闭它，然后重试。
Install|ຕິດຕັ້ງ|ติดตั้ง|Installer|安装
Install {0}|ຕິດຕັ້ງ {0}|ติดตั้ง {0}|Installer {0}|安装 {0}
Install {0}?|ຕິດຕັ້ງ {0} ບໍ?|ติดตั้ง {0} ไหม|Installer {0} ?|安装 {0}？
Update 1 app|ອັບເດດ 1 ແອັບ|อัปเดต 1 แอป|Mettre à jour 1 appli|更新 1 个应用
Update {0} apps|ອັບເດດ {0} ແອັບ|อัปเดต {0} แอป|Mettre à jour {0} applis|更新 {0} 个应用
Update all|ອັບເດດທັງໝົດ|อัปเดตทั้งหมด|Tout mettre à jour|全部更新
1 update|1 ອັບເດດ|1 อัปเดต|1 mise à jour|1 个更新
{0} updates|{0} ອັບເດດ|{0} อัปเดต|{0} mises à jour|{0} 个更新
{0} updates are ready|{0} ອັບເດດພ້ອມແລ້ວ|{0} อัปเดตพร้อมแล้ว|{0} mises à jour sont prêtes|{0} 个更新已就绪
{0} is ready|{0} ພ້ອມແລ້ວ|{0} พร้อมแล้ว|{0} est prêt|{0} 已就绪
You have {0}.|ທ່ານມີ {0}.|คุณมี {0}|Vous avez la {0}.|您当前为 {0}。
Your secure office. Installed apps open without internet.|ຫ້ອງການທີ່ປອດໄພຂອງທ່ານ. ແອັບທີ່ຕິດຕັ້ງແລ້ວເປີດໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ.|ออฟฟิศที่ปลอดภัยของคุณ แอปที่ติดตั้งแล้วเปิดได้โดยไม่มีอินเทอร์เน็ต|Votre bureau sécurisé. Les applis installées s'ouvrent sans internet.|您的安全办公套件。已安装的应用无需网络即可打开。
No internet right now. The apps on this Mac still open.|ຕອນນີ້ບໍ່ມີອິນເຕີເນັດ. ແອັບໃນ Mac ນີ້ຍັງເປີດໄດ້.|ตอนนี้ไม่มีอินเทอร์เน็ต แอปใน Mac นี้ยังเปิดได้|Pas d'internet pour l'instant. Les applis de ce Mac s'ouvrent toujours.|目前没有网络。此 Mac 上的应用仍可打开。
It is not on this Mac yet. The download is {0}.|ມັນຍັງບໍ່ຢູ່ໃນ Mac ນີ້. ຂະໜາດດາວໂຫຼດ {0}.|ยังไม่อยู่ใน Mac นี้ ขนาดดาวน์โหลด {0}|Elle n'est pas encore sur ce Mac. Le téléchargement fait {0}.|尚未安装在此 Mac 上。下载大小为 {0}。
It is not on this Mac yet.|ມັນຍັງບໍ່ຢູ່ໃນ Mac ນີ້.|ยังไม่อยู่ใน Mac นี้|Elle n'est pas encore sur ce Mac.|尚未安装在此 Mac 上。
After that it opens without internet and saves your files on this Mac.|ຫຼັງຈາກນັ້ນ ມັນເປີດໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ ແລະ ບັນທຶກໄຟລ໌ໃນ Mac ນີ້.|หลังจากนั้นจะเปิดได้โดยไม่มีอินเทอร์เน็ต และบันทึกไฟล์ใน Mac นี้|Ensuite, elle s'ouvre sans internet et enregistre vos fichiers sur ce Mac.|之后无需网络即可打开，并将文件保存在此 Mac 上。
{0} is being installed|ກຳລັງຕິດຕັ້ງ {0}|กำลังติดตั้ง {0}|{0} est en cours d'installation|正在安装 {0}
Talio Enterprise and Nova|Talio Enterprise ແລະ Nova|Talio Enterprise และ Nova|Talio Enterprise et Nova|Talio Enterprise 和 Nova
{0} is not on this Mac yet. Installing it needs internet.|{0} ຍັງບໍ່ມີໃນ Mac ນີ້. ການຕິດຕັ້ງຕ້ອງໃຊ້ອິນເຕີເນັດ.|ยังไม่มี {0} ใน Mac เครื่องนี้ การติดตั้งต้องใช้อินเทอร์เน็ต|{0} n'est pas encore sur ce Mac. Son installation nécessite Internet.|此 Mac 上还没有 {0}。安装需要联网。
{0} cannot be installed right now. Try again later.|ຕອນນີ້ຕິດຕັ້ງ {0} ບໍ່ໄດ້. ລອງໃໝ່ພາຍຫຼັງ.|ตอนนี้ติดตั้ง {0} ไม่ได้ ลองใหม่ภายหลัง|{0} ne peut pas être installé pour le moment. Réessayez plus tard.|目前无法安装 {0}。请稍后再试。
Leave room for others|ເຫຼືອໄວ້ໃຫ້ຄົນອື່ນ|เผื่อให้คนอื่น|Laisser de la place aux autres|为他人留出带宽
Downloads use less of the internet, so calls and the till stay quick|ການດາວໂຫຼດໃຊ້ອິນເຕີເນັດໜ້ອຍລົງ, ການໂທ ແລະ ເຄື່ອງຂາຍຈຶ່ງໄວ|การดาวน์โหลดใช้อินเทอร์เน็ตน้อยลง การโทรและเครื่องขายจึงเร็ว|Les téléchargements utilisent moins d'internet, les appels et la caisse restent rapides|下载占用更少网络，通话和收银保持流畅
Leave room keeps calls and the till quick for everyone here.|ເຫຼືອໄວ້ຊ່ວຍໃຫ້ການໂທ ແລະ ເຄື່ອງຂາຍໄວສຳລັບທຸກຄົນ.|การเผื่อไว้ช่วยให้การโทรและเครื่องขายเร็วสำหรับทุกคน|Laisser de la place garde les appels et la caisse rapides pour tous.|留出带宽可让这里所有人的通话和收银保持流畅。
Speed|ຄວາມໄວ|ความเร็ว|Vitesse|速度
Fastest|ໄວທີ່ສຸດ|เร็วที่สุด|Le plus rapide|最快
All files|ໄຟລ໌ທັງໝົດ|ไฟล์ทั้งหมด|Tous les fichiers|所有文件
Documents|ເອກະສານ|เอกสาร|Documents|文档
Videos|ວິດີໂອ|วิดีโอ|Vidéos|视频
Pictures|ຮູບພາບ|รูปภาพ|Images|图片
Zip files|ໄຟລ໌ Zip|ไฟล์ Zip|Fichiers Zip|压缩文件
Other files|ໄຟລ໌ອື່ນ|ไฟล์อื่น|Autres fichiers|其他文件
Add a link|ເພີ່ມລິ້ງ|เพิ่มลิงก์|Ajouter un lien|添加链接
Horizon downloads the file. Copy its address from a website or a message.|Horizon ຈະດາວໂຫຼດໄຟລ໌. ສຳເນົາທີ່ຢູ່ຈາກເວັບໄຊ ຫຼື ຂໍ້ຄວາມ.|Horizon จะดาวน์โหลดไฟล์ คัดลอกที่อยู่จากเว็บไซต์หรือข้อความ|Horizon télécharge le fichier. Copiez son adresse depuis un site ou un message.|Horizon 会下载该文件。请从网站或消息中复制其地址。
Address of the file|ທີ່ຢູ່ຂອງໄຟລ໌|ที่อยู่ของไฟล์|Adresse du fichier|文件地址
When|ເມື່ອໃດ|เมื่อไร|Quand|时间
Now|ດຽວນີ້|ตอนนี้|Maintenant|现在
In 1 hour|ໃນ 1 ຊົ່ວໂມງ|อีก 1 ชั่วโมง|Dans 1 heure|1 小时后
Tonight at 23:00|ຄືນນີ້ 23:00|คืนนี้ 23:00|Ce soir à 23:00|今晚 23:00
Download|ດາວໂຫຼດ|ดาวน์โหลด|Télécharger|下载
Downloading|ກຳລັງດາວໂຫຼດ|กำลังดาวน์โหลด|Téléchargement|正在下载
Pause all|ພັກທັງໝົດ|หยุดทั้งหมด|Tout suspendre|全部暂停
Continue all|ສືບຕໍ່ທັງໝົດ|ทำต่อทั้งหมด|Tout reprendre|全部继续
Continue|ສືບຕໍ່|ทำต่อ|Continuer|继续
Start now|ເລີ່ມດຽວນີ້|เริ่มตอนนี้|Commencer maintenant|立即开始
Show in folder|ສະແດງໃນໂຟນເດີ|แสดงในโฟลเดอร์|Afficher dans le dossier|在文件夹中显示
Paused|ພັກໄວ້|หยุดชั่วคราว|En pause|已暂停
Stopped|ຢຸດແລ້ວ|หยุดแล้ว|Arrêté|已停止
Waiting for the internet|ກຳລັງລໍຖ້າອິນເຕີເນັດ|กำลังรออินเทอร์เน็ต|En attente d'internet|正在等待网络
It goes on by itself|ມັນຈະສືບຕໍ່ເອງ|จะทำต่อเอง|Il reprendra tout seul|会自动继续
Coming in {0} parts at the same time|ມາພ້ອມກັນ {0} ສ່ວນ|มาพร้อมกัน {0} ส่วน|En {0} parties à la fois|同时分 {0} 部分下载
1 second left|ເຫຼືອ 1 ວິນາທີ|เหลือ 1 วินาที|1 seconde restante|剩余 1 秒
{0} seconds left|ເຫຼືອ {0} ວິນາທີ|เหลือ {0} วินาที|{0} secondes restantes|剩余 {0} 秒
1 minute left|ເຫຼືອ 1 ນາທີ|เหลือ 1 นาที|1 minute restante|剩余 1 分钟
{0} minutes left|ເຫຼືອ {0} ນາທີ|เหลือ {0} นาที|{0} minutes restantes|剩余 {0} 分钟
1 hour left|ເຫຼືອ 1 ຊົ່ວໂມງ|เหลือ 1 ชั่วโมง|1 heure restante|剩余 1 小时
{0} hours left|ເຫຼືອ {0} ຊົ່ວໂມງ|เหลือ {0} ชั่วโมง|{0} heures restantes|剩余 {0} 小时
Starts at {0}, if Horizon is open|ເລີ່ມເວລາ {0}, ຖ້າ Horizon ເປີດຢູ່|เริ่มเวลา {0} หาก Horizon เปิดอยู่|Commence à {0}, si Horizon est ouvert|{0} 开始（需打开 Horizon）
The website has another version of the file now. Start the download again.|ເວັບໄຊມີໄຟລ໌ຮຸ່ນອື່ນແລ້ວ. ເລີ່ມດາວໂຫຼດໃໝ່.|เว็บไซต์มีไฟล์รุ่นอื่นแล้ว เริ่มดาวน์โหลดใหม่|Le site a maintenant une autre version du fichier. Relancez le téléchargement.|网站上的文件已更新。请重新下载。
The website wants you to sign in again. Open its page, then press Continue.|ເວັບໄຊໃຫ້ທ່ານເຂົ້າລະບົບອີກ. ເປີດໜ້າຂອງມັນ ແລ້ວກົດ ສືບຕໍ່.|เว็บไซต์ให้คุณเข้าสู่ระบบอีกครั้ง เปิดหน้าเว็บแล้วกดทำต่อ|Le site vous demande de vous reconnecter. Ouvrez sa page, puis appuyez sur Continuer.|网站要求重新登录。请打开其页面，然后点击“继续”。
The file could not be written.|ຂຽນໄຟລ໌ບໍ່ໄດ້.|เขียนไฟล์ไม่ได้|Le fichier n'a pas pu être écrit.|无法写入文件。
The internet did not come back. Press Continue to go on.|ອິນເຕີເນັດບໍ່ກັບມາ. ກົດ ສືບຕໍ່.|อินเทอร์เน็ตไม่กลับมา กดทำต่อ|Internet n'est pas revenu. Appuyez sur Continuer.|网络未恢复。请点击“继续”。
My modules|ໂມດູນຂອງຂ້ອຍ|โมดูลของฉัน|Mes modules|我的模块
The till is open. Press Exit in the till first.|ເຄື່ອງຂາຍເປີດຢູ່. ກົດອອກໃນເຄື່ອງຂາຍກ່ອນ.|เครื่องขายเปิดอยู่ กดออกในเครื่องขายก่อน|La caisse est ouverte. Quittez-la d'abord.|收银台已打开，请先在收银台中退出。
{0} did not open. Your role may have changed: choose it on the Talio start page.|{0} ບໍ່ເປີດ. ສິດຂອງທ່ານອາດປ່ຽນແລ້ວ: ເລືອກໃນໜ້າເລີ່ມຕົ້ນ Talio.|{0} ไม่เปิด สิทธิ์ของคุณอาจเปลี่ยนไป เลือกจากหน้าเริ่มต้น Talio|{0} ne s'est pas ouvert. Votre rôle a peut-être changé : choisissez-le sur la page d'accueil Talio.|{0} 未打开。您的角色可能已更改：请在 Talio 起始页中选择。
Find an app|ຊອກຫາແອັບ|ค้นหาแอป|Chercher une appli|查找应用
No app has that name.|ບໍ່ມີແອັບຊື່ນີ້.|ไม่มีแอปชื่อนี้|Aucune appli ne porte ce nom.|没有这个名称的应用。
People, payroll, attendance and your company tools.|ພະນັກງານ, ເງິນເດືອນ, ການເຂົ້າວຽກ ແລະ ເຄື່ອງມືຂອງບໍລິສັດ.|พนักงาน เงินเดือน การลงเวลา และเครื่องมือของบริษัท|Personnel, paie, présences et outils de votre entreprise.|员工、薪资、考勤和公司工具。
Switches, routers, firewalls and Wi-Fi.|ສະວິດ, ເຣົາເຕີ, ໄຟວໍ ແລະ Wi-Fi.|สวิตช์ เราเตอร์ ไฟร์วอลล์ และ Wi-Fi|Commutateurs, routeurs, pare-feu et Wi-Fi.|交换机、路由器、防火墙和 Wi-Fi。
T-Assistance. Help staff on their computers.|T-Assistance. ຊ່ວຍພະນັກງານໃນຄອມພິວເຕີຂອງເຂົາ.|T-Assistance ช่วยพนักงานบนคอมพิวเตอร์ของเขา|T-Assistance. Aider le personnel sur son ordinateur.|T-Assistance。远程协助员工的电脑。
Secure Office. Documents, sheets, slides, PDF.|Secure Office. ເອກະສານ, ຕາຕະລາງ, ສະໄລ້, PDF.|Secure Office เอกสาร ตาราง สไลด์ PDF|Secure Office. Documents, tableurs, présentations, PDF.|Secure Office。文档、表格、幻灯片、PDF。
Music all day, also without internet.|ເພງຕະຫຼອດມື້, ບໍ່ມີອິນເຕີເນັດກໍໄດ້.|เพลงทั้งวัน แม้ไม่มีอินเทอร์เน็ต|De la musique toute la journée, même sans internet.|。全天音乐，无网络也能播放。
Fingerprint and face scanners. For the scanner computer.|ເຄື່ອງສະແກນລາຍນິ້ວມື ແລະ ໃບໜ້າ. ສຳລັບຄອມທີ່ຕໍ່ເຄື່ອງສະແກນ.|เครื่องสแกนลายนิ้วมือและใบหน้า สำหรับคอมที่ต่อเครื่องสแกน|Lecteurs d'empreintes et de visages. Pour l'ordinateur relié aux lecteurs.|指纹和人脸扫描仪。用于连接扫描仪的电脑。
Open|ເປີດ|เปิด|Ouvrir|打开
Get|ຕິດຕັ້ງ|ติดตั้ง|Installer|获取
Update|ອັບເດດ|อัปเดต|Mettre à jour|更新
Cancel|ຍົກເລີກ|ยกเลิก|Annuler|取消
Remove|ລຶບອອກ|ลบออก|Supprimer|移除
More|ເພີ່ມເຕີມ|เพิ่มเติม|Plus|更多
Show in Finder|ສະແດງໃນ Finder|แสดงใน Finder|Afficher dans le Finder|在访达中显示
Remove from this Mac...|ລຶບອອກຈາກ Mac ນີ້...|ลบออกจาก Mac นี้...|Supprimer de ce Mac...|从此 Mac 移除...
Opens in Horizon|ເປີດໃນ Horizon|เปิดใน Horizon|S'ouvre dans Horizon|在 Horizon 中打开
7 apps|7 ແອັບ|7 แอป|7 applis|7 个应用
Not on this Mac|ຍັງບໍ່ມີໃນ Mac ນີ້|ยังไม่มีใน Mac นี้|Pas sur ce Mac|此 Mac 上没有
Installed|ຕິດຕັ້ງແລ້ວ|ติดตั้งแล้ว|Installée|已安装
Running here|ກຳລັງເຮັດວຽກຢູ່ນີ້|กำลังทำงานที่นี่|En marche ici|正在此处运行
Mac app|ແອັບ Mac|แอป Mac|Appli Mac|Mac 应用
{0} is out|ມີເວີຊັນ {0} ແລ້ວ|มีเวอร์ชัน {0} แล้ว|{0} est disponible|{0} 已发布
Version {0}|ເວີຊັນ {0}|เวอร์ชัน {0}|Version {0}|版本 {0}
Version {0} · You have the newest version.|ເວີຊັນ {0} · ເປັນເວີຊັນໃໝ່ສຸດແລ້ວ.|เวอร์ชัน {0} · เป็นเวอร์ชันล่าสุดแล้ว|Version {0} · Vous avez la dernière version.|版本 {0} · 已是最新版本。
Version {0} · {1} is out|ເວີຊັນ {0} · ມີ {1} ແລ້ວ|เวอร์ชัน {0} · มี {1} แล้ว|Version {0} · {1} est disponible|版本 {0} · {1} 已发布
Version {0} · Could not check for a new version|ເວີຊັນ {0} · ກວດຫາເວີຊັນໃໝ່ບໍ່ໄດ້|เวอร์ชัน {0} · ตรวจหาเวอร์ชันใหม่ไม่ได้|Version {0} · Vérification impossible|版本 {0} · 无法检查新版本
Installed · Newest is {0}. It updates itself.|ຕິດຕັ້ງແລ້ວ · ໃໝ່ສຸດແມ່ນ {0}. ມັນອັບເດດເອງ.|ติดตั้งแล้ว · ล่าสุดคือ {0} แอปอัปเดตเอง|Installée · La dernière est {0}. Elle se met à jour seule.|已安装 · 最新为 {0}，会自动更新。
Installed · Could not check for a new version|ຕິດຕັ້ງແລ້ວ · ກວດຫາເວີຊັນໃໝ່ບໍ່ໄດ້|ติดตั้งแล้ว · ตรวจหาเวอร์ชันใหม่ไม่ได้|Installée · Vérification impossible|已安装 · 无法检查新版本
Runs here without its Mac app|ເຮັດວຽກຢູ່ນີ້ໂດຍບໍ່ມີແອັບ Mac|ทำงานที่นี่โดยไม่มีแอป Mac|Fonctionne ici sans son appli Mac|在此运行，未安装其 Mac 应用
Not on this Mac · Newest is {0}|ຍັງບໍ່ມີໃນ Mac ນີ້ · ໃໝ່ສຸດແມ່ນ {0}|ยังไม่มีใน Mac นี้ · ล่าสุดคือ {0}|Pas sur ce Mac · La dernière est {0}|此 Mac 上没有 · 最新为 {0}
Talio Enterprise, Nova and Aegis|Talio Enterprise, Nova ແລະ Aegis|Talio Enterprise, Nova และ Aegis|Talio Enterprise, Nova et Aegis|Talio Enterprise、Nova 和 Aegis
Always the newest version. They open from the web.|ໃໝ່ສຸດສະເໝີ. ເປີດຈາກເວັບ.|ล่าสุดเสมอ เปิดจากเว็บ|Toujours la dernière version. Elles s'ouvrent depuis le web.|始终为最新版本，从网页打开。
Updates, your apps and the browser.|ອັບເດດ, ແອັບຂອງທ່ານ ແລະ ບຣາວເຊີ.|อัปเดต แอปของคุณ และเบราว์เซอร์|Mises à jour, vos applis et le navigateur.|更新、您的应用和浏览器。
Automatic updates|ອັບເດດອັດຕະໂນມັດ|อัปเดตอัตโนมัติ|Mises à jour automatiques|自动更新
Horizon Browser downloads new versions by itself and puts them in place when it closes.|Horizon ດາວໂຫຼດເວີຊັນໃໝ່ເອງ ແລະ ຕິດຕັ້ງເມື່ອປິດ.|Horizon ดาวน์โหลดเวอร์ชันใหม่เองและติดตั้งเมื่อปิด|Horizon télécharge les nouvelles versions et les installe à la fermeture.|Horizon 会自动下载新版本，并在关闭时安装。
Automatic updates are on|ເປີດອັບເດດອັດຕະໂນມັດແລ້ວ|เปิดอัปเดตอัตโนมัติแล้ว|Mises à jour automatiques activées|自动更新已开启
Automatic updates are off|ປິດອັບເດດອັດຕະໂນມັດແລ້ວ|ปิดอัปเดตอัตโนมัติแล้ว|Mises à jour automatiques désactivées|自动更新已关闭
Open web apps in Horizon|ເປີດເວັບແອັບໃນ Horizon|เปิดเว็บแอปใน Horizon|Ouvrir les applis web dans Horizon|在 Horizon 中打开网页应用
Otherwise they open in the default browser of this Mac.|ຖ້າບໍ່ ຈະເປີດໃນບຣາວເຊີຫຼັກຂອງ Mac ນີ້.|มิฉะนั้นจะเปิดในเบราว์เซอร์หลักของ Mac นี้|Sinon, elles s'ouvrent dans le navigateur par défaut de ce Mac.|否则在此 Mac 的默认浏览器中打开。
Browser settings|ການຕັ້ງຄ່າບຣາວເຊີ|การตั้งค่าเบราว์เซอร์|Réglages du navigateur|浏览器设置
Search engine, privacy, appearance, downloads and the default browser.|ເຄື່ອງມືຄົ້ນຫາ, ຄວາມເປັນສ່ວນຕົວ, ຮູບແບບ, ດາວໂຫຼດ ແລະ ບຣາວເຊີຫຼັກ.|เครื่องมือค้นหา ความเป็นส่วนตัว รูปแบบ ดาวน์โหลด และเบราว์เซอร์หลัก|Moteur de recherche, confidentialité, apparence, téléchargements et navigateur par défaut.|搜索引擎、隐私、外观、下载和默认浏览器。
Check for updates|ກວດຫາອັບເດດ|ตรวจหาอัปเดต|Rechercher les mises à jour|检查更新
Checking...|ກຳລັງກວດສອບ...|กำลังตรวจสอบ...|Vérification...|正在检查...
You have the newest version.|ເປັນເວີຊັນໃໝ່ສຸດແລ້ວ.|เป็นเวอร์ชันล่าสุดแล้ว|Vous avez la dernière version.|已是最新版本。
Downloading {0}: {1}%|ກຳລັງດາວໂຫຼດ {0}: {1}%|กำลังดาวน์โหลด {0}: {1}%|Téléchargement de {0} : {1} %|正在下载 {0}：{1}%
Checking {0}...|ກຳລັງກວດສອບ {0}...|กำลังตรวจสอบ {0}...|Vérification de {0}...|正在检查 {0}...
Version {0} is ready. It is put in place when Horizon closes.|ເວີຊັນ {0} ພ້ອມແລ້ວ. ຈະຕິດຕັ້ງເມື່ອປິດ Horizon.|เวอร์ชัน {0} พร้อมแล้ว จะติดตั้งเมื่อปิด Horizon|La version {0} est prête. Elle s'installe à la fermeture d'Horizon.|版本 {0} 已就绪，将在 Horizon 关闭时安装。
Version {0} is out. Horizon cannot replace itself here, so download it from the releases page.|ມີເວີຊັນ {0} ແລ້ວ. Horizon ປ່ຽນຕົວເອງບໍ່ໄດ້ຢູ່ນີ້, ກະລຸນາດາວໂຫຼດຈາກໜ້າເວີຊັນ.|มีเวอร์ชัน {0} แล้ว Horizon เปลี่ยนตัวเองที่นี่ไม่ได้ โปรดดาวน์โหลดจากหน้าเวอร์ชัน|La version {0} est disponible. Horizon ne peut pas se remplacer ici : téléchargez-la depuis la page des versions.|版本 {0} 已发布。Horizon 无法在此自行替换，请从发布页下载。
Restart to update ({0})|ເປີດໃໝ່ເພື່ອອັບເດດ ({0})|เปิดใหม่เพื่ออัปเดต ({0})|Redémarrer pour mettre à jour ({0})|重启以更新（{0}）
Update ready · Restart|ອັບເດດພ້ອມແລ້ວ · ເປີດໃໝ່|อัปเดตพร้อมแล้ว · เปิดใหม่|Mise à jour prête · Redémarrer|更新就绪 · 重启
New version {0}|ເວີຊັນໃໝ່ {0}|เวอร์ชันใหม่ {0}|Nouvelle version {0}|新版本 {0}
Horizon {0} is ready. Restart to use it.|Horizon {0} ພ້ອມແລ້ວ. ເປີດໃໝ່ເພື່ອໃຊ້.|Horizon {0} พร้อมแล้ว เปิดใหม่เพื่อใช้งาน|Horizon {0} est prêt. Redémarrez pour l'utiliser.|Horizon {0} 已就绪，重启即可使用。
Update to Horizon {0}|ອັບເດດເປັນ Horizon {0}|อัปเดตเป็น Horizon {0}|Passer à Horizon {0}|更新到 Horizon {0}
Horizon closes and opens again in a few seconds. Save your work in Talio Enterprise first. You then sign in again.|Horizon ຈະປິດ ແລະ ເປີດໃໝ່ໃນບໍ່ກີ່ວິນາທີ. ບັນທຶກວຽກໃນ Talio Enterprise ກ່ອນ. ຈາກນັ້ນເຂົ້າລະບົບໃໝ່.|Horizon จะปิดและเปิดใหม่ในไม่กี่วินาที บันทึกงานใน Talio Enterprise ก่อน แล้วเข้าระบบอีกครั้ง|Horizon se ferme puis se rouvre en quelques secondes. Enregistrez d'abord votre travail dans Talio Enterprise. Vous devrez vous reconnecter.|Horizon 将关闭并在几秒后重新打开。请先保存 Talio Enterprise 中的工作，之后需重新登录。
Restart now|ເປີດໃໝ່ດຽວນີ້|เปิดใหม่ตอนนี้|Redémarrer maintenant|立即重启
Later|ພາຍຫຼັງ|ภายหลัง|Plus tard|稍后
Finding the newest version...|ກຳລັງຊອກຫາເວີຊັນໃໝ່ສຸດ...|กำลังหาเวอร์ชันล่าสุด...|Recherche de la dernière version...|正在查找最新版本...
Checking the file...|ກຳລັງກວດສອບໄຟລ໌...|กำลังตรวจสอบไฟล์...|Vérification du fichier...|正在检查文件...
Installing...|ກຳລັງຕິດຕັ້ງ...|กำลังติดตั้ง...|Installation...|正在安装...
{0} is installed and ready to open|ຕິດຕັ້ງ {0} ແລ້ວ, ພ້ອມເປີດ|ติดตั้ง {0} แล้ว พร้อมเปิด|{0} est installée et prête|{0} 已安装，可以打开
Drag {0} into Applications|ລາກ {0} ໄປໃສ່ Applications|ลาก {0} ไปที่ Applications|Glissez {0} dans Applications|将 {0} 拖入“应用程序”
Download cancelled|ຍົກເລີກການດາວໂຫຼດແລ້ວ|ยกเลิกการดาวน์โหลดแล้ว|Téléchargement annulé|下载已取消
Opening {0}|ກຳລັງເປີດ {0}|กำลังเปิด {0}|Ouverture de {0}|正在打开 {0}
Remove {0}|ລຶບ {0}|ลบ {0}|Supprimer {0}|移除 {0}
Remove {0} from this Mac?|ລຶບ {0} ອອກຈາກ Mac ນີ້ບໍ?|ลบ {0} ออกจาก Mac นี้ไหม|Supprimer {0} de ce Mac ?|从此 Mac 移除 {0}？
The app goes to the Trash. Its settings stay on this Mac, so they are back if you get it again.|ແອັບຈະໄປຖັງຂີ້ເຫຍື້ອ. ການຕັ້ງຄ່າຍັງຢູ່ໃນ Mac ນີ້, ຕິດຕັ້ງໃໝ່ກໍໄດ້ຄືນ.|แอปจะไปที่ถังขยะ การตั้งค่ายังอยู่ใน Mac นี้ ติดตั้งใหม่ก็ได้คืน|L'appli va à la corbeille. Ses réglages restent sur ce Mac et reviennent si vous la réinstallez.|应用将移到废纸篓。其设置保留在此 Mac 上，重新安装后即可恢复。
{0} is in the Trash|{0} ຢູ່ໃນຖັງຂີ້ເຫຍື້ອແລ້ວ|{0} อยู่ในถังขยะแล้ว|{0} est dans la corbeille|{0} 已移到废纸篓
Changing your role...|ກຳລັງປ່ຽນບົດບາດ...|กำลังเปลี่ยนบทบาท...|Changement de rôle...|正在切换角色…
Getting your roles...|ກຳລັງໂຫຼດບົດບາດ...|กำลังโหลดบทบาท...|Chargement de vos rôles...|正在获取您的角色…
Your role is now {0}|ບົດບາດຂອງທ່ານຕອນນີ້ແມ່ນ {0}|บทบาทของคุณตอนนี้คือ {0}|Votre rôle est maintenant {0}|您现在的角色是 {0}
Your role did not change. Try again.|ບົດບາດບໍ່ໄດ້ປ່ຽນ. ລອງໃໝ່.|บทบาทไม่ได้เปลี่ยน ลองใหม่|Votre rôle n'a pas changé. Réessayez.|角色未更改。请重试。
Talio Enterprise did not answer. Try again.|Talio Enterprise ບໍ່ຕອບ. ລອງໃໝ່.|Talio Enterprise ไม่ตอบ ลองใหม่|Talio Enterprise n'a pas répondu. Réessayez.|Talio Enterprise 没有响应。请重试。
See the staff portal as another person...|ເບິ່ງໜ້າພະນັກງານໃນນາມຄົນອື່ນ...|ดูหน้าพนักงานในฐานะคนอื่น...|Voir le portail du personnel comme une autre personne...|以其他人的身份查看员工门户…
Problem log|ບັນທຶກບັນຫາ|บันทึกปัญหา|Journal des problèmes|问题日志
Keep a log|ເກັບບັນທຶກ|เก็บบันทึก|Tenir un journal|保留日志
What was pressed, what Horizon did and what went wrong, in a text file for each day. It is kept on this Mac for 30 days and is not sent anywhere. Websites, searches, typed text, names and passwords are never in it.|ສິ່ງທີ່ກົດ, ສິ່ງທີ່ Horizon ເຮັດ ແລະ ສິ່ງທີ່ຜິດພາດ, ໃນໄຟລ໌ຂໍ້ຄວາມແຕ່ລະມື້. ເກັບໄວ້ໃນ Mac ນີ້ 30 ມື້ ແລະ ບໍ່ຖືກສົ່ງໄປໃສ. ບໍ່ມີເວັບໄຊ, ການຄົ້ນຫາ, ຂໍ້ຄວາມທີ່ພິມ, ຊື່ ຫຼື ລະຫັດຜ່ານ.|สิ่งที่กด สิ่งที่ Horizon ทำ และสิ่งที่ผิดพลาด ในไฟล์ข้อความของแต่ละวัน เก็บไว้ใน Mac เครื่องนี้ 30 วันและไม่ส่งไปที่ใด ไม่มีเว็บไซต์ การค้นหา ข้อความที่พิมพ์ ชื่อ หรือรหัสผ่าน|Ce qui a été pressé, ce que Horizon a fait et ce qui a échoué, dans un fichier texte par jour. Il reste 30 jours sur ce Mac et n'est envoyé nulle part. Il ne contient jamais de sites, de recherches, de texte saisi, de noms ni de mots de passe.|每天一个文本文件，记录按下的内容、Horizon 的操作和出错情况。在此 Mac 上保留 30 天，不会发送到任何地方。其中绝不包含网站、搜索、输入的文字、姓名或密码。
Each one keeps its own tabs, for example Work and Home|ແຕ່ລະອັນເກັບແທັບຂອງຕົນ, ເຊັ່ນ ວຽກ ແລະ ເຮືອນ|แต่ละพื้นที่เก็บแท็บของตัวเอง เช่น งาน และ บ้าน|Chacun garde ses propres onglets, par exemple Travail et Maison|每个工作区保留自己的标签页，例如工作和家庭
In use now|ກຳລັງໃຊ້|กำลังใช้อยู่|Utilisé maintenant|正在使用
Use|ໃຊ້|ใช้|Utiliser|使用
Log files|ໄຟລ໌ບັນທຶກ|ไฟล์บันทึก|Fichiers du journal|日志文件
Open folder|ເປີດໂຟນເດີ|เปิดโฟลเดอร์|Ouvrir le dossier|打开文件夹
Problem report|ລາຍງານບັນຫາ|รายงานปัญหา|Rapport de problème|问题报告
One file with the last 3 days, to send to whoever fixes Horizon|ໄຟລ໌ດຽວຂອງ 3 ມື້ຫຼ້າສຸດ, ສຳລັບສົ່ງໃຫ້ຜູ້ແກ້ໄຂ Horizon|ไฟล์เดียวของ 3 วันล่าสุด สำหรับส่งให้ผู้แก้ไข Horizon|Un fichier avec les 3 derniers jours, à envoyer à la personne qui répare Horizon|包含最近 3 天的一个文件，可发送给修复 Horizon 的人
Save report...|ບັນທຶກລາຍງານ...|บันทึกรายงาน...|Enregistrer le rapport...|保存报告…
The problem report is saved|ບັນທຶກລາຍງານແລ້ວ|บันทึกรายงานแล้ว|Le rapport est enregistré|问题报告已保存
Problems since Horizon started|ບັນຫາຕັ້ງແຕ່ເປີດ Horizon|ปัญหาตั้งแต่เปิด Horizon|Problèmes depuis le démarrage de Horizon|Horizon 启动以来的问题
No problems since Horizon started|ບໍ່ມີບັນຫາຕັ້ງແຕ່ເປີດ Horizon|ไม่มีปัญหาตั้งแต่เปิด Horizon|Aucun problème depuis le démarrage de Horizon|Horizon 启动以来没有问题
Open the Horizon Log Folder|ເປີດໂຟນເດີບັນທຶກ Horizon|เปิดโฟลเดอร์บันทึก Horizon|Ouvrir le dossier du journal Horizon|打开 Horizon 日志文件夹
Save a Problem Report...|ບັນທຶກລາຍງານບັນຫາ...|บันทึกรายงานปัญหา...|Enregistrer un rapport de problème...|保存问题报告…
Help|ຊ່ວຍເຫຼືອ|ช่วยเหลือ|Aide|帮助
Close {0} and update it?|ປິດ {0} ແລ້ວອັບເດດບໍ?|ปิด {0} แล้วอัปเดตไหม|Fermer {0} et le mettre à jour ?|关闭 {0} 并更新？
{0} is still open. It can have its old name, {1}. If something is not saved, it asks you first.|{0} ຍັງເປີດຢູ່. ມັນອາດໃຊ້ຊື່ເກົ່າ {1}. ຖ້າມີວຽກທີ່ຍັງບໍ່ໄດ້ບັນທຶກ, ແອັບຈະຖາມທ່ານກ່ອນ.|{0} ยังเปิดอยู่ อาจใช้ชื่อเดิมคือ {1} หากมีงานที่ยังไม่ได้บันทึก แอปจะถามคุณก่อน|{0} est encore ouvert, peut-être sous son ancien nom, {1}. Si un travail n'est pas enregistré, l'app vous le demande d'abord.|{0} 仍在运行，可能显示旧名称 {1}。如有未保存的内容，应用会先询问您。
Close and update|ປິດ ແລະ ອັບເດດ|ปิดแล้วอัปเดต|Fermer et mettre à jour|关闭并更新
Closing the app...|ກຳລັງປິດແອັບ...|กำลังปิดแอป...|Fermeture de l'app...|正在关闭应用…
{0} is still open. Save your work, quit the app, then press Update.|{0} ຍັງເປີດຢູ່. ບັນທຶກວຽກ, ອອກຈາກແອັບ, ແລ້ວກົດ ອັບເດດ.|{0} ยังเปิดอยู่ บันทึกงาน ออกจากแอป แล้วกดอัปเดต|{0} est encore ouvert. Enregistrez votre travail, quittez l'app, puis appuyez sur Mettre à jour.|{0} 仍在运行。请保存工作并退出应用，然后按更新。
Close {0} first, then try again.|ປິດ {0} ກ່ອນ, ແລ້ວລອງໃໝ່.|ปิด {0} ก่อน แล้วลองใหม่|Fermez d'abord {0}, puis réessayez.|请先关闭 {0}，然后重试。
{0} could not be removed. In Finder, open Applications and drag it to the Trash.|ລຶບ {0} ບໍ່ໄດ້. ໃນ Finder ເປີດ Applications ແລ້ວລາກໄປຖັງຂີ້ເຫຍື້ອ.|ลบ {0} ไม่ได้ ใน Finder เปิด Applications แล้วลากไปที่ถังขยะ|{0} n'a pas pu être supprimée. Dans le Finder, ouvrez Applications et glissez-la dans la corbeille.|无法移除 {0}。请在访达中打开“应用程序”，将其拖到废纸篓。
{0} needs a Mac with Apple silicon (M1 or newer).|{0} ຕ້ອງໃຊ້ Mac ຊິບ Apple (M1 ຂຶ້ນໄປ).|{0} ต้องใช้ Mac ชิป Apple (M1 ขึ้นไป)|{0} nécessite un Mac avec puce Apple (M1 ou plus récent).|{0} 需要配备 Apple 芯片的 Mac（M1 或更新）。
The download could not start. Try again.|ເລີ່ມດາວໂຫຼດບໍ່ໄດ້. ລອງໃໝ່.|เริ่มดาวน์โหลดไม่ได้ ลองใหม่|Le téléchargement n'a pas pu démarrer. Réessayez.|无法开始下载，请重试。
The download is not the right file, so it was deleted.|ໄຟລ໌ທີ່ດາວໂຫຼດບໍ່ຖືກຕ້ອງ, ຈຶ່ງລຶບແລ້ວ.|ไฟล์ที่ดาวน์โหลดไม่ถูกต้อง จึงลบแล้ว|Ce n'est pas le bon fichier, il a été supprimé.|下载的文件不正确，已删除。
The download stopped. Check the internet and try again.|ດາວໂຫຼດຢຸດ. ກວດອິນເຕີເນັດ ແລ້ວລອງໃໝ່.|ดาวน์โหลดหยุด ตรวจอินเทอร์เน็ตแล้วลองใหม่|Le téléchargement s'est arrêté. Vérifiez internet et réessayez.|下载已中断，请检查网络后重试。
The download was damaged, so it was deleted. Try again.|ໄຟລ໌ເສຍ, ຈຶ່ງລຶບແລ້ວ. ລອງໃໝ່.|ไฟล์เสียหาย จึงลบแล้ว ลองใหม่|Le fichier était endommagé, il a été supprimé. Réessayez.|文件已损坏并删除，请重试。
The newest version has no Mac download yet.|ເວີຊັນໃໝ່ສຸດຍັງບໍ່ມີໄຟລ໌ສຳລັບ Mac.|เวอร์ชันล่าสุดยังไม่มีไฟล์สำหรับ Mac|La dernière version n'a pas encore de fichier pour Mac.|最新版本尚无 Mac 下载文件。
The newest version could not be found.|ຊອກຫາເວີຊັນໃໝ່ສຸດບໍ່ພົບ.|หาเวอร์ชันล่าสุดไม่พบ|La dernière version est introuvable.|找不到最新版本。
GitHub is busy. Try again in an hour.|GitHub ບໍ່ຫວ່າງ. ລອງໃໝ່ໃນ 1 ຊົ່ວໂມງ.|GitHub ไม่ว่าง ลองใหม่ใน 1 ชั่วโมง|GitHub est occupé. Réessayez dans une heure.|GitHub 正忙，请一小时后重试。
Sign in|ເຂົ້າລະບົບ|เข้าระบบ|Se connecter|登录
Sign out|ອອກຈາກລະບົບ|ออกจากระบบ|Se déconnecter|退出登录
{0} · Offline|{0} · ອອບລາຍ|{0} · ออฟไลน์|{0} · Hors ligne|{0} · 离线
Sign in with your Talio account|ເຂົ້າລະບົບດ້ວຍບັນຊີ Talio|เข้าระบบด้วยบัญชี Talio|Connectez-vous avec votre compte Talio|使用 Talio 账户登录
Signed in as {0}|ເຂົ້າລະບົບເປັນ {0}|เข้าระบบเป็น {0}|Connecté : {0}|已登录：{0}
If you sign out, Talio Enterprise closes. Save your work there first.|ຖ້າອອກຈາກລະບົບ, Talio Enterprise ຈະປິດ. ບັນທຶກວຽກກ່ອນ.|ถ้าออกจากระบบ Talio Enterprise จะปิด บันทึกงานก่อน|Si vous vous déconnectez, Talio Enterprise se ferme. Enregistrez d'abord votre travail.|退出登录会关闭 Talio Enterprise，请先保存工作。
There is no internet. You can use the other apps. Company data opens again when the internet is back.|ບໍ່ມີອິນເຕີເນັດ. ທ່ານໃຊ້ແອັບອື່ນໄດ້. ຂໍ້ມູນບໍລິສັດເປີດໄດ້ເມື່ອມີອິນເຕີເນັດ.|ไม่มีอินเทอร์เน็ต คุณใช้แอปอื่นได้ ข้อมูลบริษัทจะเปิดได้เมื่อมีอินเทอร์เน็ต|Pas d'internet. Les autres applis fonctionnent. Les données de l'entreprise reviendront avec internet.|没有网络。您可以使用其他应用，网络恢复后可再次打开公司数据。
Welcome, {0}|ຍິນດີຕ້ອນຮັບ, {0}|ยินดีต้อนรับ {0}|Bienvenue, {0}|欢迎，{0}
Are you still there?|ທ່ານຍັງຢູ່ບໍ?|คุณยังอยู่ไหม|Êtes-vous toujours là ?|您还在吗？
Horizon signs you out in 1 minute. Move the mouse to stay signed in.|Horizon ຈະອອກຈາກລະບົບໃນ 1 ນາທີ. ຂະຫຍັບເມົ້າເພື່ອໃຊ້ຕໍ່.|Horizon จะออกจากระบบใน 1 นาที ขยับเมาส์เพื่อใช้ต่อ|Horizon vous déconnecte dans 1 minute. Bougez la souris pour rester connecté.|Horizon 将在 1 分钟后退出登录。移动鼠标可保持登录。
Sign in to Talio|ເຂົ້າລະບົບ Talio|เข้าระบบ Talio|Se connecter à Talio|登录 Talio
Sign in in the main window.|ເຂົ້າລະບົບໃນໜ້າຕ່າງຫຼັກ.|เข้าระบบในหน้าต่างหลัก|Connectez-vous dans la fenêtre principale.|请在主窗口登录。
Go to sign-in|ໄປໜ້າເຂົ້າລະບົບ|ไปหน้าเข้าระบบ|Aller à la connexion|前往登录
Back to Horizon sign-in|ກັບໄປໜ້າເຂົ້າລະບົບ Horizon|กลับไปหน้าเข้าระบบ Horizon|Retour à la connexion Horizon|返回 Horizon 登录
No internet|ບໍ່ມີອິນເຕີເນັດ|ไม่มีอินเทอร์เน็ต|Pas d'internet|没有网络
No internet. You can still use the other apps.|ບໍ່ມີອິນເຕີເນັດ. ທ່ານຍັງໃຊ້ແອັບອື່ນໄດ້.|ไม่มีอินเทอร์เน็ต คุณยังใช้แอปอื่นได้|Pas d'internet. Les autres applis fonctionnent.|没有网络，您仍可使用其他应用。
The internet is back. Click your name to sign in to Talio Enterprise.|ອິນເຕີເນັດກັບມາແລ້ວ. ກົດຊື່ຂອງທ່ານເພື່ອເຂົ້າ Talio Enterprise.|อินเทอร์เน็ตกลับมาแล้ว คลิกชื่อของคุณเพื่อเข้า Talio Enterprise|Internet est revenu. Cliquez sur votre nom pour vous connecter à Talio Enterprise.|网络已恢复。点击您的姓名登录 Talio Enterprise。
Sign in, and {0} opens next|ເຂົ້າລະບົບ, ແລ້ວ {0} ຈະເປີດ|เข้าระบบ แล้ว {0} จะเปิด|Connectez-vous, puis {0} s'ouvrira|登录后将打开 {0}
Talio Time Interface is not running here|Talio Time Interface ບໍ່ໄດ້ເຮັດວຽກຢູ່ນີ້|Talio Time Interface ไม่ได้ทำงานที่นี่|Talio Time Interface ne fonctionne pas ici|Talio Time Interface 未在此运行
It runs on the computer that is connected to your fingerprint or face scanners. Start it there, then open it from the launcher on that computer.|ມັນເຮັດວຽກໃນຄອມທີ່ຕໍ່ກັບເຄື່ອງສະແກນ. ເປີດຢູ່ຄອມນັ້ນກ່ອນ, ແລ້ວເປີດຈາກ Horizon ໃນຄອມນັ້ນ.|ทำงานบนคอมที่ต่อกับเครื่องสแกน เปิดที่คอมนั้นก่อน แล้วเปิดจาก Horizon บนคอมนั้น|Il fonctionne sur l'ordinateur relié aux lecteurs. Démarrez-le là-bas, puis ouvrez-le depuis Horizon sur cet ordinateur.|它在连接扫描仪的电脑上运行。请先在那台电脑上启动，再从那里的 Horizon 打开。
New Tab|ແທັບໃໝ່|แท็บใหม่|Nouvel onglet|新标签页
History|ປະຫວັດ|ประวัติ|Historique|历史记录
Favorites|ລາຍການໂປດ|รายการโปรด|Favoris|收藏夹
Downloads|ດາວໂຫຼດ|ดาวน์โหลด|Téléchargements|下载
Passwords|ລະຫັດຜ່ານ|รหัสผ่าน|Mots de passe|密码
Personal|ສ່ວນຕົວ|ส่วนตัว|Personnel|个人
Search or type a web address|ຄົ້ນຫາ ຫຼື ພິມທີ່ຢູ່ເວັບ|ค้นหาหรือพิมพ์ที่อยู่เว็บ|Rechercher ou saisir une adresse|搜索或输入网址
Search {0} or type a web address|ຄົ້ນຫາໃນ {0} ຫຼື ພິມທີ່ຢູ່ເວັບ|ค้นหาใน {0} หรือพิมพ์ที่อยู่เว็บ|Rechercher sur {0} ou saisir une adresse|在 {0} 中搜索或输入网址
Search {0}|ຄົ້ນຫາໃນ {0}|ค้นหาใน {0}|Rechercher sur {0}|在 {0} 中搜索
Address and search bar|ແຖບທີ່ຢູ່ ແລະ ຄົ້ນຫາ|แถบที่อยู่และค้นหา|Barre d'adresse et de recherche|地址和搜索栏
Site information|ຂໍ້ມູນເວັບໄຊ|ข้อมูลเว็บไซต์|Informations sur le site|网站信息
Add this page to favorites|ເພີ່ມໜ້ານີ້ໃນລາຍການໂປດ|เพิ่มหน้านี้ในรายการโปรด|Ajouter cette page aux favoris|将此页加入收藏夹
Reading mode|ໂໝດອ່ານ|โหมดอ่าน|Mode lecture|阅读模式
Reset zoom|ຂະໜາດປົກກະຕິ|ขนาดปกติ|Taille normale|恢复缩放
Back|ກັບຄືນ|กลับ|Retour|后退
Forward|ໄປໜ້າ|ไปข้างหน้า|Avancer|前进
Reload|ໂຫຼດໃໝ່|โหลดใหม่|Actualiser|重新加载
Stop|ຢຸດ|หยุด|Arrêter|停止
Home|ໜ້າຫຼັກ|หน้าแรก|Accueil|主页
Split view|ແບ່ງໜ້າຈໍ|แบ่งหน้าจอ|Vue partagée|分屏
Settings and more|ການຕັ້ງຄ່າ ແລະ ອື່ນໆ|การตั้งค่าและอื่นๆ|Réglages et plus|设置及更多
Workspaces|ພື້ນທີ່ເຮັດວຽກ|พื้นที่ทำงาน|Espaces de travail|工作区
Vertical tabs|ແທັບແນວຕັ້ງ|แท็บแนวตั้ง|Onglets verticaux|垂直标签页
Search tabs|ຄົ້ນຫາແທັບ|ค้นหาแท็บ|Chercher un onglet|搜索标签页
Back to apps|ກັບໄປແອັບ|กลับไปที่แอป|Retour aux applis|返回应用
Private|ສ່ວນຕົວ|ส่วนตัว|Privé|隐私
Sign in to {0}|ເຂົ້າ {0}|เข้าสู่ {0}|Se connecter à {0}|登录 {0}
Your network asks for a name and password.|ເຄືອຂ່າຍຂອງທ່ານຂໍຊື່ ແລະ ລະຫັດຜ່ານ.|เครือข่ายของคุณขอชื่อและรหัสผ่าน|Votre réseau demande un nom et un mot de passe.|您的网络要求输入名称和密码。
This connection is not encrypted. Others on the network could read the password.|ການເຊື່ອມຕໍ່ນີ້ບໍ່ໄດ້ເຂົ້າລະຫັດ. ຄົນອື່ນໃນເຄືອຂ່າຍອາດອ່ານລະຫັດຜ່ານໄດ້.|การเชื่อมต่อนี้ไม่ได้เข้ารหัส คนอื่นในเครือข่ายอาจอ่านรหัสผ่านได้|Cette connexion n'est pas chiffrée. D'autres sur le réseau pourraient lire le mot de passe.|此连接未加密，网络中的其他人可能读取密码。
This site or device asks for a name and password.|ເວັບ ຫຼື ອຸປະກອນນີ້ຂໍຊື່ ແລະ ລະຫັດຜ່ານ.|เว็บหรืออุปกรณ์นี้ขอชื่อและรหัสผ่าน|Ce site ou cet appareil demande un nom et un mot de passe.|此网站或设备要求输入名称和密码。
Name|ຊື່|ชื่อ|Nom|名称
Password|ລະຫັດຜ່ານ|รหัสผ่าน|Mot de passe|密码
Save|ບັນທຶກ|บันทึก|Enregistrer|保存
Could not save browser data|ບັນທຶກຂໍ້ມູນບຣາວເຊີບໍ່ໄດ້|บันทึกข้อมูลเบราว์เซอร์ไม่ได้|Impossible d'enregistrer les données du navigateur|无法保存浏览器数据
The page stopped working|ໜ້ານີ້ຢຸດເຮັດວຽກ|หน้านี้หยุดทำงาน|La page ne répond plus|页面已停止工作
No results|ບໍ່ພົບ|ไม่พบ|Aucun résultat|无结果
Leave without saving?|ອອກໂດຍບໍ່ບັນທຶກບໍ?|ออกโดยไม่บันทึกไหม|Quitter sans enregistrer ?|不保存就离开？
Unfinished work in "{0}" will be lost.|ວຽກທີ່ຍັງບໍ່ແລ້ວໃນ "{0}" ຈະເສຍ.|งานที่ยังไม่เสร็จใน "{0}" จะหายไป|Le travail en cours dans "{0}" sera perdu.|“{0}”中未完成的工作将丢失。
Unfinished work will be lost in: {0}|ວຽກທີ່ຍັງບໍ່ແລ້ວຈະເສຍໃນ: {0}|งานที่ยังไม่เสร็จจะหายไปใน: {0}|Travail en cours perdu dans : {0}|以下页面未完成的工作将丢失：{0}
Leave|ອອກ|ออก|Quitter|离开
Stay|ຢູ່ຕໍ່|อยู่ต่อ|Rester|留下
No recently closed tabs|ບໍ່ມີແທັບທີ່ຫາກໍປິດ|ไม่มีแท็บที่เพิ่งปิด|Aucun onglet fermé récemment|没有最近关闭的标签页
New tab group|ກຸ່ມແທັບໃໝ່|กลุ่มแท็บใหม่|Nouveau groupe d'onglets|新建标签页组
Color|ສີ|สี|Couleur|颜色
Create|ສ້າງ|สร้าง|Créer|创建
Grey|ເທົາ|เทา|Gris|灰色
Blue|ຟ້າ|น้ำเงิน|Bleu|蓝色
Red|ແດງ|แดง|Rouge|红色
Yellow|ເຫຼືອງ|เหลือง|Jaune|黄色
Green|ຂຽວ|เขียว|Vert|绿色
Pink|ບົວ|ชมพู|Rose|粉色
Purple|ມ່ວງ|ม่วง|Violet|紫色
Cyan|ຟ້າອ່ອນ|ฟ้า|Cyan|青色
Orange|ສົ້ມ|ส้ม|Orange|橙色
Widen tabs|ຂະຫຍາຍແທັບ|ขยายแท็บ|Élargir les onglets|加宽标签页
Narrow tabs|ຫຍໍ້ແທັບ|ย่อแท็บ|Réduire les onglets|收窄标签页
Rename or recolor...|ປ່ຽນຊື່ ຫຼື ສີ...|เปลี่ยนชื่อหรือสี...|Renommer ou changer la couleur...|重命名或更改颜色...
Edit group|ແກ້ໄຂກຸ່ມ|แก้ไขกลุ่ม|Modifier le groupe|编辑组
New tab in group|ແທັບໃໝ່ໃນກຸ່ມ|แท็บใหม่ในกลุ่ม|Nouvel onglet dans le groupe|在组中新建标签页
Ungroup|ຍົກເລີກກຸ່ມ|เลิกจัดกลุ่ม|Dissocier|取消分组
Close group|ປິດກຸ່ມ|ปิดกลุ่ม|Fermer le groupe|关闭组
Unmute|ເປີດສຽງ|เปิดเสียง|Rétablir le son|取消静音
Mute|ປິດສຽງ|ปิดเสียง|Couper le son|静音
Close tab|ປິດແທັບ|ปิดแท็บ|Fermer l'onglet|关闭标签页
New tab to the right|ແທັບໃໝ່ທາງຂວາ|แท็บใหม่ทางขวา|Nouvel onglet à droite|在右侧新建标签页
Duplicate|ເຮັດຊ້ຳ|ทำซ้ำ|Dupliquer|复制标签页
Unpin|ຖອນໝຸດ|เลิกปักหมุด|Désépingler|取消固定
Pin|ປັກໝຸດ|ปักหมุด|Épingler|固定
Put to sleep|ພັກແທັບ|พักแท็บ|Mettre en veille|休眠
Leave split view|ອອກຈາກແບ່ງໜ້າຈໍ|ออกจากแบ่งหน้าจอ|Quitter la vue partagée|退出分屏
Show in split view|ສະແດງແບບແບ່ງໜ້າຈໍ|แสดงแบบแบ่งหน้าจอ|Afficher en vue partagée|在分屏中显示
New group...|ກຸ່ມໃໝ່...|กลุ่มใหม่...|Nouveau groupe...|新建组...
Move to {0}|ຍ້າຍໄປ {0}|ย้ายไปที่ {0}|Déplacer vers {0}|移至 {0}
Remove from group|ເອົາອອກຈາກກຸ່ມ|นำออกจากกลุ่ม|Retirer du groupe|从组中移除
Close|ປິດ|ปิด|Fermer|关闭
Close other tabs|ປິດແທັບອື່ນ|ปิดแท็บอื่น|Fermer les autres onglets|关闭其他标签页
Close tabs to the right|ປິດແທັບທາງຂວາ|ปิดแท็บทางขวา|Fermer les onglets à droite|关闭右侧标签页
Reopen closed tab|ເປີດແທັບທີ່ປິດຄືນ|เปิดแท็บที่ปิดอีกครั้ง|Rouvrir l'onglet fermé|重新打开关闭的标签页
Dangerous|ອັນຕະລາຍ|อันตราย|Dangereux|危险
Not secure|ບໍ່ປອດໄພ|ไม่ปลอดภัย|Non sécurisé|不安全
Open site|ເປີດເວັບ|เปิดเว็บ|Ouvrir le site|打开网站
Switch to tab|ໄປແທັບນັ້ນ|ไปที่แท็บนั้น|Aller à l'onglet|切换到标签页
Connection is encrypted|ການເຊື່ອມຕໍ່ເຂົ້າລະຫັດແລ້ວ|การเชื่อมต่อเข้ารหัสแล้ว|Connexion chiffrée|连接已加密
Connection is not secure. Do not enter passwords or card numbers.|ການເຊື່ອມຕໍ່ບໍ່ປອດໄພ. ຢ່າໃສ່ລະຫັດຜ່ານ ຫຼື ເລກບັດ.|การเชื่อมต่อไม่ปลอดภัย อย่าใส่รหัสผ่านหรือเลขบัตร|Connexion non sécurisée. Ne saisissez ni mot de passe ni numéro de carte.|连接不安全，请勿输入密码或卡号。
Ad and tracker blocking is off|ປິດການບລັອກໂຄສະນາ ແລະ ຕົວຕິດຕາມຢູ່|ปิดการบล็อกโฆษณาและตัวติดตามอยู่|Le blocage des pubs et traqueurs est désactivé|广告和跟踪器拦截已关闭
Clear cookies and data for this site|ລຶບຄຸກກີ້ ແລະ ຂໍ້ມູນຂອງເວັບນີ້|ลบคุกกี้และข้อมูลของเว็บนี้|Effacer les cookies et données de ce site|清除此网站的 Cookie 和数据
Site data cleared|ລຶບຂໍ້ມູນເວັບແລ້ວ|ลบข้อมูลเว็บแล้ว|Données du site effacées|网站数据已清除
Reset camera, microphone and other permissions|ຕັ້ງສິດກ້ອງ, ໄມ ແລະ ອື່ນໆໃໝ່|รีเซ็ตสิทธิ์กล้อง ไมโครโฟน และอื่นๆ|Réinitialiser les autorisations (caméra, micro, etc.)|重置摄像头、麦克风等权限
Permissions reset|ຕັ້ງສິດໃໝ່ແລ້ວ|รีเซ็ตสิทธิ์แล้ว|Autorisations réinitialisées|权限已重置
Privacy settings|ການຕັ້ງຄ່າຄວາມເປັນສ່ວນຕົວ|การตั้งค่าความเป็นส่วนตัว|Réglages de confidentialité|隐私设置
Edit favorite|ແກ້ໄຂລາຍການໂປດ|แก้ไขรายการโปรด|Modifier le favori|编辑收藏
Address|ທີ່ຢູ່|ที่อยู่|Adresse|地址
Folder (leave empty for the favorites bar)|ໂຟນເດີ (ປະຫວ່າງໄວ້ສຳລັບແຖບລາຍການໂປດ)|โฟลเดอร์ (เว้นว่างสำหรับแถบรายการโปรด)|Dossier (vide pour la barre de favoris)|文件夹（留空则放在收藏夹栏）
That address is not valid|ທີ່ຢູ່ນີ້ບໍ່ຖືກຕ້ອງ|ที่อยู่นี้ไม่ถูกต้อง|Cette adresse n'est pas valide|该地址无效
That address does not look right|ທີ່ຢູ່ນີ້ເບິ່ງບໍ່ຖືກຕ້ອງ|ที่อยู่นี้ดูไม่ถูกต้อง|Cette adresse semble incorrecte|该地址似乎不正确
Favorites cannot be added in a private window|ເພີ່ມລາຍການໂປດໃນໜ້າຕ່າງສ່ວນຕົວບໍ່ໄດ້|เพิ่มรายการโปรดในหน้าต่างส่วนตัวไม่ได้|Impossible d'ajouter des favoris en fenêtre privée|隐私窗口中无法添加收藏
Added to {0}|ເພີ່ມໃສ່ {0} ແລ້ວ|เพิ่มใน {0} แล้ว|Ajouté à {0}|已添加到 {0}
Added to favorites|ເພີ່ມໃນລາຍການໂປດແລ້ວ|เพิ่มในรายการโปรดแล้ว|Ajouté aux favoris|已加入收藏夹
Edit favorite...|ແກ້ໄຂລາຍການໂປດ...|แก้ไขรายการโปรด...|Modifier le favori...|编辑收藏...
Remove favorite|ລຶບລາຍການໂປດ|ลบรายการโปรด|Supprimer le favori|移除收藏
Open in new tab|ເປີດໃນແທັບໃໝ່|เปิดในแท็บใหม่|Ouvrir dans un nouvel onglet|在新标签页中打开
Open in private window|ເປີດໃນໜ້າຕ່າງສ່ວນຕົວ|เปิดในหน้าต่างส่วนตัว|Ouvrir en fenêtre privée|在隐私窗口中打开
Edit|ແກ້ໄຂ|แก้ไข|Modifier|编辑
Delete|ລຶບ|ลบ|Supprimer|删除
Open favorites page|ເປີດໜ້າລາຍການໂປດ|เปิดหน้ารายการโปรด|Ouvrir la page des favoris|打开收藏夹页面
Add open pages to favorites|ເພີ່ມໜ້າທີ່ເປີດຢູ່ໃນລາຍການໂປດ|เพิ่มหน้าที่เปิดอยู่ในรายการโปรด|Ajouter les pages ouvertes aux favoris|将打开的页面加入收藏夹
Add this page to a folder|ເພີ່ມໜ້ານີ້ໃສ່ໂຟນເດີ|เพิ่มหน้านี้ในโฟลเดอร์|Ajouter cette page à un dossier|将此页添加到文件夹
Import favorites|ນຳເຂົ້າລາຍການໂປດ|นำเข้ารายการโปรด|Importer des favoris|导入收藏夹
Export favorites|ສົ່ງອອກລາຍການໂປດ|ส่งออกรายการโปรด|Exporter les favoris|导出收藏夹
Remove duplicate favorites|ລຶບລາຍການໂປດທີ່ຊ້ຳ|ลบรายการโปรดที่ซ้ำ|Supprimer les favoris en double|移除重复收藏
Show favorites bar|ສະແດງແຖບລາຍການໂປດ|แสดงแถบรายการโปรด|Afficher la barre de favoris|显示收藏夹栏
Always|ສະເໝີ|เสมอ|Toujours|始终
Never|ບໍ່ເຄີຍ|ไม่เลย|Jamais|从不
Only on new tabs|ສະເພາະແທັບໃໝ່|เฉพาะแท็บใหม่|Seulement sur les nouveaux onglets|仅在新标签页
Show favorites button in toolbar|ສະແດງປຸ່ມລາຍການໂປດໃນແຖບເຄື່ອງມື|แสดงปุ่มรายการโปรดในแถบเครื่องมือ|Afficher le bouton des favoris|在工具栏显示收藏夹按钮
Favorites are still in the ⋯ menu|ລາຍການໂປດຍັງຢູ່ໃນເມນູ ⋯|รายการโปรดยังอยู่ในเมนู ⋯|Les favoris restent dans le menu ⋯|收藏夹仍在 ⋯ 菜单中
Favorites added: {0}|ເພີ່ມລາຍການໂປດແລ້ວ: {0}|เพิ่มรายการโปรดแล้ว: {0}|Favoris ajoutés : {0}|已添加收藏：{0}
Favorites imported: {0}|ນຳເຂົ້າລາຍການໂປດແລ້ວ: {0}|นำเข้ารายการโปรดแล้ว: {0}|Favoris importés : {0}|已导入收藏：{0}
Duplicates removed: {0}|ລຶບທີ່ຊ້ຳແລ້ວ: {0}|ลบที่ซ้ำแล้ว: {0}|Doublons supprimés : {0}|已移除重复项：{0}
Passwords imported: {0}|ນຳເຂົ້າລະຫັດຜ່ານແລ້ວ: {0}|นำเข้ารหัสผ่านแล้ว: {0}|Mots de passe importés : {0}|已导入密码：{0}
Folder name (a new name makes a new folder)|ຊື່ໂຟນເດີ (ຊື່ໃໝ່ຈະສ້າງໂຟນເດີໃໝ່)|ชื่อโฟลเดอร์ (ชื่อใหม่จะสร้างโฟลเดอร์ใหม่)|Nom du dossier (un nouveau nom crée un dossier)|文件夹名称（新名称将新建文件夹）
Add|ເພີ່ມ|เพิ่ม|Ajouter|添加
There are no duplicates|ບໍ່ມີລາຍການຊ້ຳ|ไม่มีรายการซ้ำ|Il n'y a pas de doublons|没有重复项
Imported|ນຳເຂົ້າ|นำเข้า|Importés|已导入
Saved {0}|ບັນທຶກ {0} ແລ້ວ|บันทึก {0} แล้ว|{0} enregistré|已保存 {0}
Find in page|ຊອກຫາໃນໜ້າ|ค้นหาในหน้า|Rechercher dans la page|在页面中查找
Previous|ກ່ອນໜ້າ|ก่อนหน้า|Précédent|上一个
Next|ຕໍ່ໄປ|ถัดไป|Suivant|下一个
This site is not safe to open|ເວັບນີ້ບໍ່ປອດໄພ|เว็บนี้ไม่ปลอดภัย|Ce site n'est pas sûr|此网站不安全
You are offline|ທ່ານບໍ່ໄດ້ເຊື່ອມຕໍ່ອິນເຕີເນັດ|คุณไม่ได้เชื่อมต่ออินเทอร์เน็ต|Vous êtes hors ligne|您已离线
This page could not be opened|ເປີດໜ້ານີ້ບໍ່ໄດ້|เปิดหน้านี้ไม่ได้|Impossible d'ouvrir cette page|无法打开此页面
The security certificate for {0} is not valid. Someone could be trying to intercept your connection, so Horizon blocked it.|ໃບຢັ້ງຢືນຄວາມປອດໄພຂອງ {0} ບໍ່ຖືກຕ້ອງ. ອາດມີຄົນພະຍາຍາມດັກການເຊື່ອມຕໍ່, Horizon ຈຶ່ງບລັອກໄວ້.|ใบรับรองความปลอดภัยของ {0} ไม่ถูกต้อง อาจมีคนพยายามดักการเชื่อมต่อ Horizon จึงบล็อกไว้|Le certificat de sécurité de {0} n'est pas valide. Quelqu'un essaie peut-être d'intercepter votre connexion : Horizon l'a bloquée.|{0} 的安全证书无效。可能有人试图拦截您的连接，因此 Horizon 已阻止。
Check your internet connection and try again.|ກວດອິນເຕີເນັດ ແລ້ວລອງໃໝ່.|ตรวจอินเทอร์เน็ตแล้วลองใหม่|Vérifiez votre connexion internet et réessayez.|请检查网络连接后重试。
Try again|ລອງໃໝ່|ลองใหม่|Réessayer|重试
Try without encryption|ລອງແບບບໍ່ເຂົ້າລະຫັດ|ลองแบบไม่เข้ารหัส|Essayer sans chiffrement|尝试不加密连接
This address is on your own network. Routers, switches and scanners often make their own certificate. Open it only if you know this device.|ທີ່ຢູ່ນີ້ຢູ່ໃນເຄືອຂ່າຍຂອງທ່ານ. ເຣົາເຕີ, ສະວິດ ແລະ ເຄື່ອງສະແກນມັກສ້າງໃບຢັ້ງຢືນເອງ. ເປີດສະເພາະຖ້າທ່ານຮູ້ຈັກອຸປະກອນນີ້.|ที่อยู่นี้อยู่ในเครือข่ายของคุณ เราเตอร์ สวิตช์ และเครื่องสแกนมักสร้างใบรับรองเอง เปิดเฉพาะเมื่อคุณรู้จักอุปกรณ์นี้|Cette adresse est sur votre réseau. Les routeurs, commutateurs et lecteurs créent souvent leur propre certificat. N'ouvrez que si vous connaissez cet appareil.|此地址位于您自己的网络。路由器、交换机和扫描仪常使用自制证书。仅在您认识该设备时打开。
Open anyway|ເປີດຕໍ່|เปิดต่อไป|Ouvrir quand même|仍然打开
Error|ຂໍ້ຜິດພາດ|ข้อผิดพลาด|Erreur|错误
Suspected dangerous site|ເວັບທີ່ອາດເປັນອັນຕະລາຍ|เว็บที่อาจเป็นอันตราย|Site suspect|疑似危险网站
If you are sure {0} is safe, you can open it until you quit Horizon. Do not enter passwords or card numbers there.|ຖ້າແນ່ໃຈວ່າ {0} ປອດໄພ, ທ່ານເປີດໄດ້ຈົນກວ່າຈະປິດ Horizon. ຢ່າໃສ່ລະຫັດຜ່ານ ຫຼື ເລກບັດ.|ถ้าแน่ใจว่า {0} ปลอดภัย คุณเปิดได้จนกว่าจะปิด Horizon อย่าใส่รหัสผ่านหรือเลขบัตร|Si vous êtes sûr que {0} est fiable, vous pouvez l'ouvrir jusqu'à la fermeture d'Horizon. N'y saisissez ni mot de passe ni numéro de carte.|如果您确定 {0} 安全，可在退出 Horizon 前打开它。请勿在该处输入密码或卡号。
Go back|ກັບຄືນ|กลับไป|Revenir|返回
Leave this site|ອອກຈາກເວັບນີ້|ออกจากเว็บนี้|Quitter ce site|离开此网站
Details|ລາຍລະອຽດ|รายละเอียด|Détails|详情
Lists can be wrong. Sources: Phishing.Database and PhishDestroy.|ລາຍການອາດຜິດໄດ້. ແຫຼ່ງ: Phishing.Database ແລະ PhishDestroy.|รายการอาจผิดได้ แหล่ง: Phishing.Database และ PhishDestroy|Les listes peuvent se tromper. Sources : Phishing.Database et PhishDestroy.|列表可能有误。来源：Phishing.Database 和 PhishDestroy。
This page has no article to read|ໜ້ານີ້ບໍ່ມີບົດຄວາມໃຫ້ອ່ານ|หน้านี้ไม่มีบทความให้อ่าน|Cette page n'a pas d'article à lire|此页面没有可阅读的文章
Read aloud|ອ່ານອອກສຽງ|อ่านออกเสียง|Lire à voix haute|朗读
Smaller text|ຕົວໜັງສືນ້ອຍລົງ|ตัวหนังสือเล็กลง|Texte plus petit|缩小文字
Larger text|ຕົວໜັງສືໃຫຍ່ຂຶ້ນ|ตัวหนังสือใหญ่ขึ้น|Texte plus grand|放大文字
Screenshot copied|ສຳເນົາຮູບໜ້າຈໍແລ້ວ|คัดลอกภาพหน้าจอแล้ว|Capture copiée|截图已复制
Copy visible area|ສຳເນົາສ່ວນທີ່ເຫັນ|คัดลอกส่วนที่เห็น|Copier la zone visible|复制可见区域
Save visible area...|ບັນທຶກສ່ວນທີ່ເຫັນ...|บันทึกส่วนที่เห็น...|Enregistrer la zone visible...|保存可见区域...
Copy full page|ສຳເນົາທັງໜ້າ|คัดลอกทั้งหน้า|Copier la page entière|复制整个页面
Save full page...|ບັນທຶກທັງໜ້າ...|บันทึกทั้งหน้า...|Enregistrer la page entière...|保存整个页面...
No video to pop out on this page|ໜ້ານີ້ບໍ່ມີວິດີໂອໃຫ້ແຍກອອກ|หน้านี้ไม่มีวิดีโอให้แยกออก|Aucune vidéo à détacher sur cette page|此页面没有可弹出的视频
Files you download appear here|ໄຟລ໌ທີ່ດາວໂຫຼດຈະຢູ່ນີ້|ไฟล์ที่ดาวน์โหลดจะอยู่ที่นี่|Vos fichiers téléchargés apparaissent ici|您下载的文件会显示在这里
Cancelled|ຍົກເລີກແລ້ວ|ยกเลิกแล้ว|Annulé|已取消
Failed|ບໍ່ສຳເລັດ|ไม่สำเร็จ|Échec|失败
Resume|ສືບຕໍ່|ทำต่อ|Reprendre|继续
Pause|ພັກ|หยุดชั่วคราว|Pause|暂停
Show|ສະແດງ|แสดง|Afficher|显示
Retry|ລອງໃໝ່|ลองใหม่|Réessayer|重试
Remove from list|ເອົາອອກຈາກລາຍການ|นำออกจากรายการ|Retirer de la liste|从列表中移除
See all downloads|ເບິ່ງດາວໂຫຼດທັງໝົດ|ดูดาวน์โหลดทั้งหมด|Voir tous les téléchargements|查看所有下载
Block|ບລັອກ|บล็อก|Bloquer|阻止
Allow once|ອະນຸຍາດເທື່ອດຽວ|อนุญาตครั้งเดียว|Autoriser une fois|仅允许一次
Allow|ອະນຸຍາດ|อนุญาต|Autoriser|允许
Always allow|ອະນຸຍາດສະເໝີ|อนุญาตเสมอ|Toujours autoriser|始终允许
wants to {0}|ຂໍ {0}|ขอ{0}|veut {0}|想要{0}
know your location|ຮູ້ຕຳແໜ່ງຂອງທ່ານ|ทราบตำแหน่งของคุณ|connaître votre position|获取您的位置
use your camera|ໃຊ້ກ້ອງຂອງທ່ານ|ใช้กล้องของคุณ|utiliser votre caméra|使用您的摄像头
use your microphone|ໃຊ້ໄມຂອງທ່ານ|ใช้ไมโครโฟนของคุณ|utiliser votre micro|使用您的麦克风
show notifications|ສະແດງການແຈ້ງເຕືອນ|แสดงการแจ้งเตือน|afficher des notifications|显示通知
read your clipboard|ອ່ານຄລິບບອດຂອງທ່ານ|อ่านคลิปบอร์ดของคุณ|lire votre presse-papiers|读取您的剪贴板
share your screen|ແບ່ງປັນໜ້າຈໍຂອງທ່ານ|แชร์หน้าจอของคุณ|partager votre écran|共享您的屏幕
 and | ແລະ | และ| et |和
Unlock|ປົດລັອກ|ปลดล็อก|Déverrouiller|解锁
Horizon is locked|Horizon ຖືກລັອກ|Horizon ถูกล็อก|Horizon est verrouillé|Horizon 已锁定
Use Touch ID to continue.|ໃຊ້ Touch ID ເພື່ອສືບຕໍ່.|ใช้ Touch ID เพื่อดำเนินการต่อ|Utilisez Touch ID pour continuer.|使用触控 ID 继续。
Passwords for {0}|ລະຫັດຜ່ານສຳລັບ {0}|รหัสผ่านสำหรับ {0}|Mots de passe pour {0}|{0} 的密码
Use a strong password|ໃຊ້ລະຫັດຜ່ານທີ່ແຂງແຮງ|ใช้รหัสผ่านที่คาดเดายาก|Utiliser un mot de passe fort|使用强密码
Manage passwords|ຈັດການລະຫັດຜ່ານ|จัดการรหัสผ่าน|Gérer les mots de passe|管理密码
The password could not be saved|ບັນທຶກລະຫັດຜ່ານບໍ່ໄດ້|บันทึกรหัสผ่านไม่ได้|Le mot de passe n'a pas pu être enregistré|无法保存密码
Password saved|ບັນທຶກລະຫັດຜ່ານແລ້ວ|บันทึกรหัสผ่านแล้ว|Mot de passe enregistré|密码已保存
Update password?|ອັບເດດລະຫັດຜ່ານບໍ?|อัปเดตรหัสผ่านไหม|Mettre à jour le mot de passe ?|更新密码？
Save password?|ບັນທຶກລະຫັດຜ່ານບໍ?|บันทึกรหัสผ่านไหม|Enregistrer le mot de passe ?|保存密码？
Never here|ບໍ່ບັນທຶກທີ່ນີ້|ไม่บันทึกที่นี่|Jamais ici|此处从不
Not now|ບໍ່ແມ່ນຕອນນີ້|ไม่ใช่ตอนนี้|Pas maintenant|暂不
Loading...|ກຳລັງໂຫຼດ...|กำลังโหลด...|Chargement...|正在加载...
Add password|ເພີ່ມລະຫັດຜ່ານ|เพิ่มรหัสผ่าน|Ajouter un mot de passe|添加密码
Website|ເວັບໄຊ|เว็บไซต์|Site web|网站
Username|ຊື່ຜູ້ໃຊ້|ชื่อผู้ใช้|Nom d'utilisateur|用户名
(no username)|(ບໍ່ມີຊື່ຜູ້ໃຊ້)|(ไม่มีชื่อผู้ใช้)|(sans nom d'utilisateur)|（无用户名）
Could not save. The website must use https.|ບັນທຶກບໍ່ໄດ້. ເວັບຕ້ອງໃຊ້ https.|บันทึกไม่ได้ เว็บต้องใช้ https|Enregistrement impossible. Le site doit utiliser https.|无法保存，网站必须使用 https。
That file does not look like exported passwords|ໄຟລ໌ນີ້ບໍ່ຄືລະຫັດຜ່ານທີ່ສົ່ງອອກ|ไฟล์นี้ไม่เหมือนรหัสผ่านที่ส่งออก|Ce fichier ne semble pas contenir de mots de passe exportés|该文件不像是导出的密码
Move to Trash|ຍ້າຍໄປຖັງຂີ້ເຫຍື້ອ|ย้ายไปถังขยะ|Mettre à la corbeille|移到废纸篓
Keep file|ເກັບໄຟລ໌ໄວ້|เก็บไฟล์ไว้|Garder le fichier|保留文件
File moved to the Trash|ຍ້າຍໄຟລ໌ໄປຖັງຂີ້ເຫຍື້ອແລ້ວ|ย้ายไฟล์ไปถังขยะแล้ว|Fichier mis à la corbeille|文件已移到废纸篓
Your saved passwords could not be opened. Quit Horizon, open it again, and click Always Allow when macOS asks about the Keychain.|ເປີດລະຫັດຜ່ານທີ່ບັນທຶກໄວ້ບໍ່ໄດ້. ປິດ Horizon, ເປີດໃໝ່, ແລ້ວກົດ Always Allow ເມື່ອ macOS ຖາມກ່ຽວກັບ Keychain.|เปิดรหัสผ่านที่บันทึกไว้ไม่ได้ ปิด Horizon เปิดใหม่ แล้วคลิก Always Allow เมื่อ macOS ถามเรื่อง Keychain|Impossible d'ouvrir vos mots de passe. Quittez Horizon, rouvrez-le et cliquez sur Toujours autoriser quand macOS parle du trousseau.|无法打开已保存的密码。请退出并重新打开 Horizon，当 macOS 询问钥匙串时点击“始终允许”。
Horizon cannot use the Keychain on this Mac, so passwords cannot be saved.|Horizon ໃຊ້ Keychain ໃນ Mac ນີ້ບໍ່ໄດ້, ຈຶ່ງບັນທຶກລະຫັດຜ່ານບໍ່ໄດ້.|Horizon ใช้ Keychain บน Mac นี้ไม่ได้ จึงบันทึกรหัสผ่านไม่ได้|Horizon ne peut pas utiliser le trousseau de ce Mac : les mots de passe ne peuvent pas être enregistrés.|Horizon 无法使用此 Mac 的钥匙串，因此无法保存密码。
Weak|ອ່ອນ|คาดเดาง่าย|Faible|弱
Reused|ໃຊ້ຊ້ຳ|ใช้ซ้ำ|Réutilisé|重复使用
Hide|ເຊື່ອງ|ซ่อน|Masquer|隐藏
Copied. It is cleared from the clipboard in 1 minute|ສຳເນົາແລ້ວ. ຈະລຶບອອກຈາກຄລິບບອດໃນ 1 ນາທີ|คัดลอกแล้ว จะลบออกจากคลิปบอร์ดใน 1 นาที|Copié. Effacé du presse-papiers dans 1 minute|已复制，1 分钟后从剪贴板清除
Copy|ສຳເນົາ|คัดลอก|Copier|复制
Edit password|ແກ້ໄຂລະຫັດຜ່ານ|แก้ไขรหัสผ่าน|Modifier le mot de passe|编辑密码
New password (leave empty to keep)|ລະຫັດຜ່ານໃໝ່ (ປະຫວ່າງໄວ້ເພື່ອໃຊ້ອັນເກົ່າ)|รหัสผ่านใหม่ (เว้นว่างเพื่อใช้อันเดิม)|Nouveau mot de passe (vide pour garder l'actuel)|新密码（留空则保留原密码）
Delete password|ລຶບລະຫັດຜ່ານ|ลบรหัสผ่าน|Supprimer le mot de passe|删除密码
Delete this password?|ລຶບລະຫັດຜ່ານນີ້ບໍ?|ลบรหัสผ่านนี้ไหม|Supprimer ce mot de passe ?|删除此密码？
No matches|ບໍ່ພົບ|ไม่พบรายการ|Aucune correspondance|没有匹配项
No saved passwords yet. Horizon offers to save them when you sign in to a site.|ຍັງບໍ່ມີລະຫັດຜ່ານ. Horizon ຈະສະເໜີບັນທຶກເມື່ອທ່ານເຂົ້າເວັບ.|ยังไม่มีรหัสผ่าน Horizon จะเสนอบันทึกเมื่อคุณเข้าสู่เว็บ|Aucun mot de passe. Horizon propose de les enregistrer quand vous vous connectez à un site.|尚无保存的密码。您登录网站时，Horizon 会提示保存。
Search passwords|ຄົ້ນຫາລະຫັດຜ່ານ|ค้นหารหัสผ่าน|Chercher un mot de passe|搜索密码
Import|ນຳເຂົ້າ|นำเข้า|Importer|导入
Export|ສົ່ງອອກ|ส่งออก|Exporter|导出
Encrypted on this Mac with a key in your Keychain. To bring passwords from Chrome or Edge, export them there as a CSV file, then import it here.|ເຂົ້າລະຫັດໃນ Mac ນີ້ດ້ວຍກະແຈໃນ Keychain. ເພື່ອນຳລະຫັດຜ່ານຈາກ Chrome ຫຼື Edge, ສົ່ງອອກເປັນໄຟລ໌ CSV ແລ້ວນຳເຂົ້າທີ່ນີ້.|เข้ารหัสบน Mac นี้ด้วยกุญแจใน Keychain ถ้าจะนำรหัสผ่านจาก Chrome หรือ Edge ให้ส่งออกเป็นไฟล์ CSV แล้วนำเข้าที่นี่|Chiffrés sur ce Mac avec une clé du trousseau. Pour récupérer ceux de Chrome ou Edge, exportez-les en CSV puis importez le fichier ici.|使用钥匙串中的密钥在此 Mac 上加密。要从 Chrome 或 Edge 导入密码，请在那里导出 CSV 文件，然后在此导入。
Edit workspace|ແກ້ໄຂພື້ນທີ່ເຮັດວຽກ|แก้ไขพื้นที่ทำงาน|Modifier l'espace|编辑工作区
New workspace|ພື້ນທີ່ເຮັດວຽກໃໝ່|พื้นที่ทำงานใหม่|Nouvel espace|新建工作区
Edit {0}...|ແກ້ໄຂ {0}...|แก้ไข {0}...|Modifier {0}...|编辑 {0}...
Delete {0}...|ລຶບ {0}...|ลบ {0}...|Supprimer {0}...|删除 {0}...
Delete {0}?|ລຶບ {0} ບໍ?|ลบ {0} ไหม|Supprimer {0} ?|删除 {0}？
Its tabs will be closed and cannot be reopened.|ແທັບທັງໝົດຈະປິດ ແລະ ເປີດຄືນບໍ່ໄດ້.|แท็บทั้งหมดจะปิดและเปิดคืนไม่ได้|Ses onglets seront fermés définitivement.|其标签页将被关闭且无法恢复。
Private window|ໜ້າຕ່າງສ່ວນຕົວ|หน้าต่างส่วนตัว|Fenêtre privée|隐私窗口
Horizon will not keep your history, cookies or site data after you close this window. Files you download stay on your Mac. Your internet provider, employer and the sites you visit can still see your activity.|Horizon ຈະບໍ່ເກັບປະຫວັດ, ຄຸກກີ້ ຫຼື ຂໍ້ມູນເວັບຫຼັງປິດໜ້າຕ່າງນີ້. ໄຟລ໌ທີ່ດາວໂຫຼດຍັງຢູ່ໃນ Mac. ຜູ້ໃຫ້ບໍລິການອິນເຕີເນັດ, ນາຍຈ້າງ ແລະ ເວັບທີ່ທ່ານເຂົ້າຍັງເຫັນໄດ້.|Horizon จะไม่เก็บประวัติ คุกกี้ หรือข้อมูลเว็บหลังปิดหน้าต่างนี้ ไฟล์ที่ดาวน์โหลดยังอยู่ใน Mac ผู้ให้บริการอินเทอร์เน็ต นายจ้าง และเว็บที่คุณเข้ายังเห็นได้|Horizon ne garde ni historique, ni cookies, ni données de sites après la fermeture. Les fichiers téléchargés restent sur votre Mac. Votre fournisseur d'accès, votre employeur et les sites visités peuvent toujours voir votre activité.|关闭此窗口后，Horizon 不会保留历史记录、Cookie 或网站数据。下载的文件会保留在 Mac 上。网络服务商、雇主和您访问的网站仍可看到您的活动。
Search|ຄົ້ນຫາ|ค้นหา|Rechercher|搜索
Remove shortcut|ລຶບທາງລັດ|ลบทางลัด|Supprimer le raccourci|移除快捷方式
Add shortcut|ເພີ່ມທາງລັດ|เพิ่มทางลัด|Ajouter un raccourci|添加快捷方式
Good morning|ສະບາຍດີຕອນເຊົ້າ|สวัสดีตอนเช้า|Bonjour|早上好
Good afternoon|ສະບາຍດີຕອນບ່າຍ|สวัสดีตอนบ่าย|Bon après-midi|下午好
Good evening|ສະບາຍດີຕອນແລງ|สวัสดีตอนเย็น|Bonsoir|晚上好
Good morning, {0}|ສະບາຍດີຕອນເຊົ້າ, {0}|สวัสดีตอนเช้า {0}|Bonjour, {0}|早上好，{0}
Good afternoon, {0}|ສະບາຍດີຕອນບ່າຍ, {0}|สวัสดีตอนบ่าย {0}|Bon après-midi, {0}|下午好，{0}
Good evening, {0}|ສະບາຍດີຕອນແລງ, {0}|สวัสดีตอนเย็น {0}|Bonsoir, {0}|晚上好，{0}
Search history|ຄົ້ນຫາປະຫວັດ|ค้นหาประวัติ|Chercher dans l'historique|搜索历史记录
Recently closed|ຫາກໍປິດ|เพิ่งปิด|Fermés récemment|最近关闭
No history found|ບໍ່ພົບປະຫວັດ|ไม่พบประวัติ|Aucun historique|未找到历史记录
Remove from history|ລຶບອອກຈາກປະຫວັດ|ลบออกจากประวัติ|Retirer de l'historique|从历史记录中移除
Search favorites|ຄົ້ນຫາລາຍການໂປດ|ค้นหารายการโปรด|Chercher un favori|搜索收藏夹
To bring favorites from Chrome or Edge, export them there as an HTML file, then import that file here.|ເພື່ອນຳລາຍການໂປດຈາກ Chrome ຫຼື Edge, ສົ່ງອອກເປັນໄຟລ໌ HTML ແລ້ວນຳເຂົ້າທີ່ນີ້.|ถ้าจะนำรายการโปรดจาก Chrome หรือ Edge ให้ส่งออกเป็นไฟล์ HTML แล้วนำเข้าที่นี่|Pour récupérer les favoris de Chrome ou Edge, exportez-les en HTML puis importez le fichier ici.|要从 Chrome 或 Edge 导入收藏夹，请在那里导出 HTML 文件，然后在此导入。
Favorites bar|ແຖບລາຍການໂປດ|แถบรายการโปรด|Barre de favoris|收藏夹栏
Delete favorite|ລຶບລາຍການໂປດ|ลบรายการโปรด|Supprimer le favori|删除收藏
Clear list|ລຶບລາຍການ|ล้างรายการ|Vider la liste|清空列表
Clearing the list does not delete the files.|ການລຶບລາຍການບໍ່ໄດ້ລຶບໄຟລ໌.|การล้างรายการไม่ได้ลบไฟล์|Vider la liste ne supprime pas les fichiers.|清空列表不会删除文件。
Make default|ຕັ້ງເປັນຫຼັກ|ตั้งเป็นค่าหลัก|Choisir par défaut|设为默认
Horizon is your default|Horizon ເປັນບຣາວເຊີຫຼັກແລ້ວ|Horizon เป็นเบราว์เซอร์หลักแล้ว|Horizon est votre navigateur par défaut|Horizon 已是默认浏览器
Also locks when your Mac sleeps or its screen locks|ລັອກເມື່ອ Mac ພັກ ຫຼື ໜ້າຈໍລັອກນຳ|ล็อกเมื่อ Mac พักหรือหน้าจอล็อกด้วย|Se verrouille aussi quand le Mac dort ou que l'écran se verrouille|Mac 睡眠或锁屏时也会锁定
Reset|ຕັ້ງໃໝ່|รีเซ็ต|Réinitialiser|重置
No sites have saved permissions.|ບໍ່ມີເວັບທີ່ບັນທຶກສິດ.|ไม่มีเว็บที่บันทึกสิทธิ์|Aucun site n'a d'autorisation enregistrée.|没有网站保存了权限。
Downloading for the first time...|ກຳລັງດາວໂຫຼດຄັ້ງທຳອິດ...|กำลังดาวน์โหลดครั้งแรก...|Premier téléchargement...|正在首次下载...
Not downloaded yet. You are not protected from dangerous sites until this is done.|ຍັງບໍ່ໄດ້ດາວໂຫຼດ. ທ່ານຍັງບໍ່ຖືກປ້ອງກັນຈາກເວັບອັນຕະລາຍຈົນກວ່າຈະແລ້ວ.|ยังไม่ได้ดาวน์โหลด คุณยังไม่ได้รับการป้องกันจากเว็บอันตรายจนกว่าจะเสร็จ|Pas encore téléchargé. Vous n'êtes pas protégé des sites dangereux d'ici là.|尚未下载。完成之前您不受危险网站防护。
{0} suspected dangerous sites, {1} ad services and {2} trackers. Updated {3}. Ads and trackers from EasyList and EasyPrivacy by the EasyList authors (easylist.to).|ເວັບອັນຕະລາຍ {0}, ບໍລິການໂຄສະນາ {1} ແລະ ຕົວຕິດຕາມ {2}. ອັບເດດ {3}. ໂຄສະນາ ແລະ ຕົວຕິດຕາມຈາກ EasyList ແລະ EasyPrivacy ໂດຍຜູ້ຂຽນ EasyList (easylist.to).|เว็บอันตราย {0} บริการโฆษณา {1} และตัวติดตาม {2} อัปเดต {3} โฆษณาและตัวติดตามจาก EasyList และ EasyPrivacy โดยผู้เขียน EasyList (easylist.to)|{0} sites suspects, {1} services de publicité et {2} traqueurs. Mis à jour : {3}. Publicités et traqueurs : EasyList et EasyPrivacy, par les auteurs d'EasyList (easylist.to).|{0} 个疑似危险网站、{1} 个广告服务和 {2} 个跟踪器。更新于 {3}。广告和跟踪器数据来自 EasyList 作者的 EasyList 和 EasyPrivacy (easylist.to)。
Needs Touch ID, or a sign-in with your Talio password|ຕ້ອງໃຊ້ Touch ID ຫຼື ເຂົ້າລະບົບດ້ວຍລະຫັດຜ່ານ Talio|ต้องใช้ Touch ID หรือเข้าระบบด้วยรหัสผ่าน Talio|Nécessite Touch ID, ou une connexion avec votre mot de passe Talio|需要触控 ID，或使用 Talio 密码登录
Horizon Browser is made by Talio Enterprise, for its hotels and businesses.|Horizon Browser ສ້າງໂດຍ Talio Enterprise ສຳລັບໂຮງແຮມ ແລະ ທຸລະກິດຂອງຕົນ.|Horizon Browser สร้างโดย Talio Enterprise สำหรับโรงแรมและธุรกิจในเครือ|Horizon Browser est créé par Talio Enterprise pour ses hôtels et entreprises.|Horizon Browser 由 Talio Enterprise 为其酒店和企业开发。
Open website|ເປີດເວັບໄຊ|เปิดเว็บไซต์|Ouvrir le site|打开网站
Copyright|ລິຂະສິດ|ลิขสิทธิ์|Droits d'auteur|版权
© {0} Talio Enterprise Suite. All rights reserved.|© {0} Talio Enterprise Suite. ສະຫງວນລິຂະສິດ.|© {0} Talio Enterprise Suite สงวนลิขสิทธิ์|© {0} Talio Enterprise Suite. Tous droits réservés.|© {0} Talio Enterprise Suite。保留所有权利。
Open-source parts|ສ່ວນໂອເພັນຊອດ|ส่วนโอเพนซอร์ส|Composants open source|开源组件
Horizon is built with Chromium, Electron and other open-source software. Those parts belong to their authors and keep their own licences.|Horizon ສ້າງດ້ວຍ Chromium, Electron ແລະ ຊອບແວໂອເພັນຊອດອື່ນ. ສ່ວນເຫຼົ່ານັ້ນເປັນຂອງຜູ້ສ້າງ ແລະ ໃຊ້ໃບອະນຸຍາດຂອງຕົນ.|Horizon สร้างด้วย Chromium, Electron และซอฟต์แวร์โอเพนซอร์สอื่น ๆ ส่วนเหล่านั้นเป็นของผู้สร้างและใช้สัญญาอนุญาตของตน|Horizon est construit avec Chromium, Electron et d'autres logiciels open source. Ces éléments appartiennent à leurs auteurs et gardent leurs licences.|Horizon 使用 Chromium、Electron 和其他开源软件构建。这些组件归其作者所有，并保留各自的许可证。
Horizon {0}, based on Chromium {1}|Horizon {0}, ໃຊ້ Chromium {1}|Horizon {0} ใช้ Chromium {1}|Horizon {0}, basé sur Chromium {1}|Horizon {0}，基于 Chromium {1}
Changes made in a private window are not kept.|ການປ່ຽນແປງໃນໜ້າຕ່າງສ່ວນຕົວຈະບໍ່ຖືກເກັບ.|การเปลี่ยนแปลงในหน้าต่างส่วนตัวจะไม่ถูกเก็บ|Les changements faits en fenêtre privée ne sont pas gardés.|在隐私窗口中所做的更改不会保留。
Appearance|ຮູບແບບ|รูปแบบ|Apparence|外观
Theme|ທີມສີ|ธีม|Thème|主题
Also tells websites which theme you prefer|ບອກເວັບວ່າທ່ານມັກທີມສີໃດນຳ|บอกเว็บด้วยว่าคุณชอบธีมใด|Indique aussi votre préférence aux sites|同时告知网站您偏好的主题
Same as Mac|ຄືກັບ Mac|เหมือนกับ Mac|Comme le Mac|与 Mac 相同
Light|ແຈ້ງ|สว่าง|Clair|浅色
Dark|ມືດ|มืด|Sombre|深色
Show tabs down the side|ສະແດງແທັບທາງຂ້າງ|แสดงแท็บด้านข้าง|Afficher les onglets sur le côté|在侧边显示标签页
Favorites button|ປຸ່ມລາຍການໂປດ|ปุ่มรายการโปรด|Bouton des favoris|收藏夹按钮
In the toolbar|ໃນແຖບເຄື່ອງມື|ในแถบเครื่องมือ|Dans la barre d'outils|在工具栏中
Home button|ປຸ່ມໜ້າຫຼັກ|ปุ่มหน้าแรก|Bouton d'accueil|主页按钮
Start and search|ເລີ່ມຕົ້ນ ແລະ ຄົ້ນຫາ|เริ่มต้นและค้นหา|Démarrage et recherche|启动和搜索
When Horizon starts|ເມື່ອເປີດ Horizon|เมื่อเปิด Horizon|Au démarrage d'Horizon|Horizon 启动时
My earlier tabs|ແທັບກ່ອນໜ້າຂອງຂ້ອຍ|แท็บก่อนหน้าของฉัน|Mes onglets précédents|我之前的标签页
Only Talio Enterprise|ສະເພາະ Talio Enterprise|เฉพาะ Talio Enterprise|Seulement Talio Enterprise|仅 Talio Enterprise
A new tab|ແທັບໃໝ່|แท็บใหม่|Un nouvel onglet|新标签页
Search engine|ເຄື່ອງມືຄົ້ນຫາ|เครื่องมือค้นหา|Moteur de recherche|搜索引擎
Default browser|ບຣາວເຊີຫຼັກ|เบราว์เซอร์หลัก|Navigateur par défaut|默认浏览器
Open links from other apps in Horizon|ເປີດລິ້ງຈາກແອັບອື່ນໃນ Horizon|เปิดลิงก์จากแอปอื่นใน Horizon|Ouvrir les liens des autres applis dans Horizon|在 Horizon 中打开其他应用的链接
Translate pages into|ແປໜ້າເວັບເປັນ|แปลหน้าเว็บเป็น|Traduire les pages en|将页面翻译成
Uses Google Translate, which receives the page address|ໃຊ້ Google Translate, ເຊິ່ງຈະໄດ້ຮັບທີ່ຢູ່ໜ້າເວັບ|ใช้ Google Translate ซึ่งจะได้รับที่อยู่หน้าเว็บ|Utilise Google Traduction, qui reçoit l'adresse de la page|使用 Google 翻译，它会收到页面地址
English|ອັງກິດ|อังกฤษ|Anglais|英语
Lao|ລາວ|ลาว|Lao|老挝语
Thai|ໄທ|ไทย|Thaï|泰语
Vietnamese|ຫວຽດນາມ|เวียดนาม|Vietnamien|越南语
Chinese (Simplified)|ຈີນ (ຕົວຫຍໍ້)|จีน (ตัวย่อ)|Chinois (simplifié)|简体中文
Japanese|ຍີ່ປຸ່ນ|ญี่ปุ่น|Japonais|日语
Korean|ເກົາຫຼີ|เกาหลี|Coréen|韩语
French|ຝຣັ່ງ|ฝรั่งเศส|Français|法语
German|ເຢຍລະມັນ|เยอรมัน|Allemand|德语
Spanish|ສະເປນ|สเปน|Espagnol|西班牙语
Privacy|ຄວາມເປັນສ່ວນຕົວ|ความเป็นส่วนตัว|Confidentialité|隐私权
Warn about dangerous sites|ເຕືອນເວັບອັນຕະລາຍ|เตือนเว็บอันตราย|Avertir des sites dangereux|危险网站警告
Checked on this Mac. The addresses you visit are not sent anywhere.|ກວດໃນ Mac ນີ້. ທີ່ຢູ່ທີ່ທ່ານເຂົ້າບໍ່ຖືກສົ່ງໄປໃສ.|ตรวจบน Mac นี้ ที่อยู่ที่คุณเข้าไม่ถูกส่งไปที่ใด|Vérifié sur ce Mac. Les adresses visitées ne sont envoyées nulle part.|在此 Mac 上检查，您访问的地址不会发送到任何地方。
Always use encrypted connections|ໃຊ້ການເຊື່ອມຕໍ່ເຂົ້າລະຫັດສະເໝີ|ใช้การเชื่อมต่อเข้ารหัสเสมอ|Toujours chiffrer les connexions|始终使用加密连接
Asks before opening a site that has none|ຖາມກ່ອນເປີດເວັບທີ່ບໍ່ເຂົ້າລະຫັດ|ถามก่อนเปิดเว็บที่ไม่เข้ารหัส|Demande avant d'ouvrir un site non chiffré|打开未加密网站前询问
Block ads|ບລັອກໂຄສະນາ|บล็อกโฆษณา|Bloquer les publicités|拦截广告
Stops known advertising services. Ads that sites host themselves can still appear.|ຢຸດບໍລິການໂຄສະນາທີ່ຮູ້ຈັກ. ໂຄສະນາຂອງເວັບເອງຍັງອາດສະແດງ.|หยุดบริการโฆษณาที่รู้จัก โฆษณาของเว็บเองยังอาจแสดง|Bloque les services publicitaires connus. Les pubs hébergées par les sites peuvent rester.|拦截已知广告服务，网站自有广告仍可能出现。
Block trackers|ບລັອກຕົວຕິດຕາມ|บล็อกตัวติดตาม|Bloquer les traqueurs|拦截跟踪器
Stops services that follow you between sites|ຢຸດບໍລິການທີ່ຕິດຕາມທ່ານລະຫວ່າງເວັບ|หยุดบริการที่ติดตามคุณระหว่างเว็บ|Bloque les services qui vous suivent d'un site à l'autre|阻止跨网站跟踪您的服务
Sign in without internet|ເຂົ້າລະບົບໂດຍບໍ່ມີອິນເຕີເນັດ|เข้าระบบโดยไม่มีอินเทอร์เน็ต|Se connecter sans internet|无网络登录
After you sign in to Talio Enterprise, this Mac can check your password without internet for 7 days. It keeps a scrambled check, not the password. Turning this off removes it.|ຫຼັງເຂົ້າ Talio Enterprise, Mac ນີ້ກວດລະຫັດຜ່ານໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ 7 ວັນ. ມັນເກັບລະຫັດກວດສອບ, ບໍ່ແມ່ນລະຫັດຜ່ານ. ປິດແລ້ວຈະລຶບອອກ.|หลังเข้า Talio Enterprise Mac นี้ตรวจรหัสผ่านได้โดยไม่มีอินเทอร์เน็ต 7 วัน โดยเก็บรหัสตรวจสอบ ไม่ใช่รหัสผ่าน เมื่อปิดจะลบออก|Après une connexion à Talio Enterprise, ce Mac peut vérifier votre mot de passe sans internet pendant 7 jours. Il garde une empreinte, pas le mot de passe. Désactiver l'efface.|登录 Talio Enterprise 后，此 Mac 可在 7 天内离线验证您的密码。它只保存加扰的校验值，不保存密码。关闭后将删除。
Lock Horizon when not in use|ລັອກ Horizon ເມື່ອບໍ່ໄດ້ໃຊ້|ล็อก Horizon เมื่อไม่ได้ใช้|Verrouiller Horizon en cas d'inactivité|不使用时锁定 Horizon
After {0} minutes|ຫຼັງ {0} ນາທີ|หลัง {0} นาที|Après {0} minutes|{0} 分钟后
After {0} hours|ຫຼັງ {0} ຊົ່ວໂມງ|หลัง {0} ชั่วโมง|Après {0} heures|{0} 小时后
Protection lists|ລາຍການປ້ອງກັນ|รายการป้องกัน|Listes de protection|防护列表
Protection lists updated|ອັບເດດລາຍການປ້ອງກັນແລ້ວ|อัปเดตรายการป้องกันแล้ว|Listes de protection mises à jour|防护列表已更新
Some lists could not be updated|ບາງລາຍການອັບເດດບໍ່ໄດ້|บางรายการอัปเดตไม่ได้|Certaines listes n'ont pas pu être mises à jour|部分列表无法更新
Update now|ອັບເດດດຽວນີ້|อัปเดตตอนนี้|Mettre à jour|立即更新
Offer to save passwords|ສະເໜີບັນທຶກລະຫັດຜ່ານ|เสนอให้บันทึกรหัสผ่าน|Proposer d'enregistrer les mots de passe|提示保存密码
Saved passwords|ລະຫັດຜ່ານທີ່ບັນທຶກໄວ້|รหัสผ่านที่บันทึกไว้|Mots de passe enregistrés|已保存的密码
View, add, import and delete|ເບິ່ງ, ເພີ່ມ, ນຳເຂົ້າ ແລະ ລຶບ|ดู เพิ่ม นำเข้า และลบ|Voir, ajouter, importer et supprimer|查看、添加、导入和删除
Manage|ຈັດການ|จัดการ|Gérer|管理
Ask sites not to sell or share my data|ຂໍໃຫ້ເວັບບໍ່ຂາຍ ຫຼື ແບ່ງປັນຂໍ້ມູນຂອງຂ້ອຍ|ขอให้เว็บไม่ขายหรือแชร์ข้อมูลของฉัน|Demander aux sites de ne pas vendre ni partager mes données|要求网站不出售或共享我的数据
Sends the Global Privacy Control signal|ສົ່ງສັນຍານ Global Privacy Control|ส่งสัญญาณ Global Privacy Control|Envoie le signal Global Privacy Control|发送全球隐私控制信号
Clear browsing data|ລຶບຂໍ້ມູນການທ່ອງເວັບ|ล้างข้อมูลการท่องเว็บ|Effacer les données de navigation|清除浏览数据
History, cookies, cache and downloads|ປະຫວັດ, ຄຸກກີ້, ແຄສ ແລະ ດາວໂຫຼດ|ประวัติ คุกกี้ แคช และดาวน์โหลด|Historique, cookies, cache et téléchargements|历史记录、Cookie、缓存和下载
Clear|ລຶບ|ล้าง|Effacer|清除
Site permissions|ສິດຂອງເວັບ|สิทธิ์ของเว็บ|Autorisations des sites|网站权限
allowed|ອະນຸຍາດ|อนุญาต|autorisé|已允许
blocked|ບລັອກ|บล็อก|bloqué|已阻止
Downloads and performance|ດາວໂຫຼດ ແລະ ປະສິດທິພາບ|ดาวน์โหลดและประสิทธิภาพ|Téléchargements et performances|下载和性能
Ask where to save each file|ຖາມບ່ອນບັນທຶກທຸກໄຟລ໌|ถามที่บันทึกทุกไฟล์|Demander où enregistrer chaque fichier|每次询问保存位置
Otherwise files go to your Downloads folder|ຖ້າບໍ່ ໄຟລ໌ຈະໄປໂຟນເດີດາວໂຫຼດ|มิฉะนั้นไฟล์จะไปที่โฟลเดอร์ดาวน์โหลด|Sinon, les fichiers vont dans Téléchargements|否则文件保存到“下载”文件夹
Put inactive tabs to sleep|ພັກແທັບທີ່ບໍ່ໄດ້ໃຊ້|พักแท็บที่ไม่ได้ใช้|Mettre en veille les onglets inactifs|让不活动的标签页休眠
Saves memory. Sleeping tabs reload when you return to them.|ປະຢັດໜ່ວຍຄວາມຈຳ. ແທັບຈະໂຫຼດໃໝ່ເມື່ອກັບມາ.|ประหยัดหน่วยความจำ แท็บจะโหลดใหม่เมื่อกลับมา|Économise la mémoire. Ces onglets se rechargent quand vous y revenez.|节省内存。返回时会重新加载休眠的标签页。
About|ກ່ຽວກັບ|เกี่ยวกับ|À propos|关于
Not included: extensions and sync. Horizon updates itself from its GitHub releases, so install new versions to get security fixes.|ບໍ່ມີ: ສ່ວນເສີມ ແລະ ການຊິງຄ໌. Horizon ອັບເດດເອງຈາກ GitHub, ຕິດຕັ້ງເວີຊັນໃໝ່ເພື່ອຄວາມປອດໄພ.|ไม่มี: ส่วนขยายและการซิงค์ Horizon อัปเดตเองจาก GitHub ติดตั้งเวอร์ชันใหม่เพื่อความปลอดภัย|Non inclus : extensions et synchronisation. Horizon se met à jour depuis ses versions GitHub : installez-les pour les correctifs de sécurité.|不包含：扩展和同步。Horizon 从 GitHub 发布自动更新，请安装新版本以获得安全修复。
Browsing data cleared|ລຶບຂໍ້ມູນການທ່ອງເວັບແລ້ວ|ล้างข้อมูลการท่องเว็บแล้ว|Données de navigation effacées|浏览数据已清除
Time range for history|ໄລຍະເວລາຂອງປະຫວັດ|ช่วงเวลาของประวัติ|Période de l'historique|历史记录时间范围
Last hour|ຊົ່ວໂມງຜ່ານມາ|ชั่วโมงที่ผ่านมา|Dernière heure|过去一小时
Last 24 hours|24 ຊົ່ວໂມງຜ່ານມາ|24 ชั่วโมงที่ผ่านมา|Dernières 24 heures|过去 24 小时
Last 7 days|7 ວັນຜ່ານມາ|7 วันที่ผ่านมา|7 derniers jours|过去 7 天
All time|ທັງໝົດ|ทั้งหมด|Depuis le début|所有时间
Cookies and site data|ຄຸກກີ້ ແລະ ຂໍ້ມູນເວັບ|คุกกี้และข้อมูลเว็บ|Cookies et données de sites|Cookie 和网站数据
All of it, whatever the time range. Signs you out of websites.|ທັງໝົດ, ທຸກຊ່ວງເວລາ. ຈະອອກຈາກລະບົບເວັບຕ່າງໆ.|ทั้งหมด ทุกช่วงเวลา จะออกจากระบบเว็บต่างๆ|Tout, quelle que soit la période. Vous déconnecte des sites.|全部清除，不受时间范围限制。会使您退出网站登录。
Cached images and files|ຮູບ ແລະ ໄຟລ໌ໃນແຄສ|รูปและไฟล์ในแคช|Images et fichiers en cache|缓存的图片和文件
All of it, whatever the time range.|ທັງໝົດ, ທຸກຊ່ວງເວລາ.|ทั้งหมด ทุกช่วงเวลา|Tout, quelle que soit la période.|全部清除，不受时间范围限制。
Download list|ລາຍການດາວໂຫຼດ|รายการดาวน์โหลด|Liste des téléchargements|下载列表
The files stay on your Mac.|ໄຟລ໌ຍັງຢູ່ໃນ Mac.|ไฟล์ยังอยู่ใน Mac|Les fichiers restent sur votre Mac.|文件会保留在 Mac 上。
New window|ໜ້າຕ່າງໃໝ່|หน้าต่างใหม่|Nouvelle fenêtre|新建窗口
New private window|ໜ້າຕ່າງສ່ວນຕົວໃໝ່|หน้าต่างส่วนตัวใหม่|Nouvelle fenêtre privée|新建隐私窗口
Zoom|ຂະໜາດ|ขนาด|Zoom|缩放
Full screen|ເຕັມຈໍ|เต็มจอ|Plein écran|全屏
Add to reading list|ເພີ່ມໃນລາຍການອ່ານ|เพิ่มในรายการอ่าน|Ajouter à la liste de lecture|加入阅读列表
Reading list|ລາຍການອ່ານ|รายการอ่าน|Liste de lecture|阅读列表
Translate page|ແປໜ້ານີ້|แปลหน้านี้|Traduire la page|翻译页面
Pop out video|ແຍກວິດີໂອອອກ|แยกวิดีโอออก|Détacher la vidéo|弹出视频
Take screenshot|ຖ່າຍຮູບໜ້າຈໍ|ถ่ายภาพหน้าจอ|Faire une capture|截图
Print|ພິມ|พิมพ์|Imprimer|打印
Save as PDF|ບັນທຶກເປັນ PDF|บันทึกเป็น PDF|Enregistrer en PDF|存储为 PDF
Save page as|ບັນທຶກໜ້າເປັນ|บันทึกหน้าเป็น|Enregistrer la page sous|页面另存为
Copy page link|ສຳເນົາລິ້ງໜ້ານີ້|คัดลอกลิงก์หน้านี้|Copier le lien de la page|复制页面链接
Developer tools|ເຄື່ອງມືນັກພັດທະນາ|เครื่องมือนักพัฒนา|Outils de développement|开发者工具
Search open and closed tabs|ຄົ້ນຫາແທັບທີ່ເປີດ ແລະ ປິດ|ค้นหาแท็บที่เปิดและปิด|Chercher parmi les onglets ouverts et fermés|搜索打开和关闭的标签页
Link copied|ສຳເນົາລິ້ງແລ້ວ|คัดลอกลิงก์แล้ว|Lien copié|链接已复制
Page source|ໂຄດໜ້າເວັບ|ซอร์สโค้ดหน้าเว็บ|Code source|页面源代码
Language|ພາສາ|ภาษา|Langue|语言
General|ທົ່ວໄປ|ทั่วไป|Général|通用
Look|ໜ້າຕາ|หน้าตา|Aspect|界面
Updates and apps|ອັບເດດ ແລະ ແອັບ|อัปเดตและแอป|Mises à jour et applis|更新和应用
Safety and privacy|ຄວາມປອດໄພ ແລະ ຄວາມເປັນສ່ວນຕົວ|ความปลอดภัยและความเป็นส่วนตัว|Sécurité et confidentialité|安全和隐私
Find a setting|ຊອກຫາການຕັ້ງຄ່າ|ค้นหาการตั้งค่า|Chercher un réglage|查找设置
No setting has that name.|ບໍ່ມີການຕັ້ງຄ່າຊື່ນີ້.|ไม่มีการตั้งค่าชื่อนี้|Aucun réglage ne porte ce nom.|没有这个名称的设置。
On this Mac|ໃນ Mac ນີ້|บน Mac นี้|Sur ce Mac|在此 Mac 上
From the web|ຈາກເວັບ|จากเว็บ|Depuis le web|来自网页
Always the newest version|ໃໝ່ສຸດສະເໝີ|ล่าสุดเสมอ|Toujours la dernière version|始终为最新版本
Update by itself|ອັບເດດເອງ|อัปเดตเอง|Se met à jour seul|自动更新
Horizon gets new versions and puts them in place when it closes|Horizon ດາວໂຫຼດເວີຊັນໃໝ່ ແລະ ຕິດຕັ້ງເມື່ອປິດ|Horizon ดาวน์โหลดเวอร์ชันใหม่และติดตั้งเมื่อปิด|Horizon récupère les nouvelles versions et les installe à la fermeture|Horizon 获取新版本并在关闭时安装
Sign-out|ການອອກຈາກລະບົບ|การออกจากระบบ|Déconnexion|自动退出
After 15 minutes without use. This keeps your company data safe.|ຫຼັງບໍ່ໄດ້ໃຊ້ 15 ນາທີ. ເພື່ອຄວາມປອດໄພຂອງຂໍ້ມູນບໍລິສັດ.|หลังไม่ได้ใช้ 15 นาที เพื่อความปลอดภัยของข้อมูลบริษัท|Après 15 minutes sans utilisation, pour protéger les données de l'entreprise.|闲置 15 分钟后退出，以保护公司数据。
Always on|ເປີດສະເໝີ|เปิดเสมอ|Toujours actif|始终开启
File|ໄຟລ໌|ไฟล์|Fichier|文件
View|ມຸມມອງ|มุมมอง|Présentation|显示
Tab|ແທັບ|แท็บ|Onglet|标签页
Close window|ປິດໜ້າຕ່າງ|ปิดหน้าต่าง|Fermer la fenêtre|关闭窗口
Undo|ຍ້ອນກັບ|เลิกทำ|Annuler l'action|撤销
Redo|ເຮັດຄືນ|ทำซ้ำอีกครั้ง|Rétablir|重做
Cut|ຕັດ|ตัด|Couper|剪切
Paste|ວາງ|วาง|Coller|粘贴
Paste and match style|ວາງຕາມຮູບແບບ|วางตามรูปแบบ|Coller en adaptant le style|粘贴并匹配样式
Select all|ເລືອກທັງໝົດ|เลือกทั้งหมด|Tout sélectionner|全选
Find next|ຊອກຕໍ່ໄປ|ค้นหาถัดไป|Rechercher le suivant|查找下一个
Find previous|ຊອກກ່ອນໜ້າ|ค้นหาก่อนหน้า|Rechercher le précédent|查找上一个
Reload page|ໂຫຼດໜ້າໃໝ່|โหลดหน้าใหม่|Actualiser la page|重新加载页面
Reload without cache|ໂຫຼດໃໝ່ໂດຍບໍ່ໃຊ້ແຄສ|โหลดใหม่โดยไม่ใช้แคช|Actualiser sans le cache|忽略缓存重新加载
Zoom in|ຂະຫຍາຍ|ขยาย|Agrandir|放大
Zoom out|ຫຍໍ້|ย่อ|Réduire|缩小
Actual size|ຂະໜາດຈິງ|ขนาดจริง|Taille réelle|实际大小
Show or hide favorites bar|ສະແດງ ຫຼື ເຊື່ອງແຖບລາຍການໂປດ|แสดงหรือซ่อนแถบรายการโปรด|Afficher ou masquer la barre de favoris|显示或隐藏收藏夹栏
View page source|ເບິ່ງໂຄດໜ້າເວັບ|ดูซอร์สโค้ดหน้าเว็บ|Afficher le code source|查看页面源代码
Show history|ສະແດງປະຫວັດ|แสดงประวัติ|Afficher l'historique|显示历史记录
Next tab|ແທັບຕໍ່ໄປ|แท็บถัดไป|Onglet suivant|下一个标签页
Previous tab|ແທັບກ່ອນໜ້າ|แท็บก่อนหน้า|Onglet précédent|上一个标签页
Open location|ໄປທີ່ຢູ່|ไปที่อยู่|Aller à une adresse|打开位置
Add to dictionary|ເພີ່ມໃນວັດຈະນານຸກົມ|เพิ่มในพจนานุกรม|Ajouter au dictionnaire|添加到词典
Copy image|ສຳເນົາຮູບ|คัดลอกรูป|Copier l'image|复制图片
Copy link|ສຳເນົາລິ້ງ|คัดลอกลิงก์|Copier le lien|复制链接
Inspect|ກວດສອບໂຄດ|ตรวจสอบโค้ด|Inspecter|检查
Open image in new tab|ເປີດຮູບໃນແທັບໃໝ່|เปิดรูปในแท็บใหม่|Ouvrir l'image dans un nouvel onglet|在新标签页中打开图片
Open link in new tab|ເປີດລິ້ງໃນແທັບໃໝ່|เปิดลิงก์ในแท็บใหม่|Ouvrir le lien dans un nouvel onglet|在新标签页中打开链接
Open link in private window|ເປີດລິ້ງໃນໜ້າຕ່າງສ່ວນຕົວ|เปิดลิงก์ในหน้าต่างส่วนตัว|Ouvrir le lien en fenêtre privée|在隐私窗口中打开链接
Open link in split view|ເປີດລິ້ງແບບແບ່ງໜ້າຈໍ|เปิดลิงก์แบบแบ่งหน้าจอ|Ouvrir le lien en vue partagée|在分屏中打开链接
Read selection aloud|ອ່ານສ່ວນທີ່ເລືອກອອກສຽງ|อ่านส่วนที่เลือกออกเสียง|Lire la sélection à voix haute|朗读所选内容
Save image as|ບັນທຶກຮູບເປັນ|บันทึกรูปเป็น|Enregistrer l'image sous|图片另存为
Save link as|ບັນທຶກລິ້ງເປັນ|บันทึกลิงก์เป็น|Enregistrer le lien sous|链接另存为
Open "{0}"?|ເປີດ "{0}" ບໍ?|เปิด "{0}" ไหม|Ouvrir "{0}" ?|打开“{0}”？
This type of file can install or change software on your Mac. Only open it if you trust {0}.|ໄຟລ໌ປະເພດນີ້ສາມາດຕິດຕັ້ງ ຫຼື ປ່ຽນໂປຣແກຣມໃນ Mac. ເປີດສະເພາະຖ້າເຊື່ອຖື {0}.|ไฟล์ประเภทนี้ติดตั้งหรือเปลี่ยนโปรแกรมใน Mac ได้ เปิดเฉพาะเมื่อเชื่อถือ {0}|Ce type de fichier peut installer ou modifier des logiciels sur votre Mac. Ne l'ouvrez que si vous faites confiance à {0}.|此类文件可在 Mac 上安装或更改软件。仅在您信任 {0} 时打开。
Good night|ລາຕີສະຫວັດ|ราตรีสวัสดิ์|Bonne nuit|晚安
Good night, {0}|ລາຕີສະຫວັດ, {0}|ราตรีสวัสดิ์ {0}|Bonne nuit, {0}|晚安，{0}
{0} is signed in without internet. Company data needs internet.|{0} ເຂົ້າລະບົບໂດຍບໍ່ມີອິນເຕີເນັດ. ຂໍ້ມູນບໍລິສັດຕ້ອງໃຊ້ອິນເຕີເນັດ.|{0} เข้าระบบโดยไม่มีอินเทอร์เน็ต ข้อมูลบริษัทต้องใช้อินเทอร์เน็ต|{0} est connecté sans internet. Les données de l'entreprise nécessitent internet.|{0} 已离线登录，公司数据需要网络。
{0}: click to open, right-click for options|{0}: ກົດເພື່ອເປີດ, ກົດຂວາເພື່ອເບິ່ງຕົວເລືອກ|{0}: คลิกเพื่อเปิด คลิกขวาเพื่อดูตัวเลือก|{0} : clic pour ouvrir, clic droit pour les options|{0}：单击打开，右键查看选项
{0}: click to close, right-click for options|{0}: ກົດເພື່ອປິດ, ກົດຂວາເພື່ອເບິ່ງຕົວເລືອກ|{0}: คลิกเพื่อปิด คลิกขวาเพื่อดูตัวเลือก|{0} : clic pour fermer, clic droit pour les options|{0}：单击收起，右键查看选项
Group|ກຸ່ມ|กลุ่ม|Groupe|组
Back to web page|ກັບໄປໜ້າເວັບ|กลับไปหน้าเว็บ|Retour à la page|返回网页
light background|ພື້ນຫຼັງແຈ້ງ|พื้นหลังสว่าง|fond clair|浅色背景
sepia background|ພື້ນຫຼັງສີນ້ຳຕານ|พื้นหลังสีซีเปีย|fond sépia|棕褐色背景
dark background|ພື້ນຫຼັງມືດ|พื้นหลังมืด|fond sombre|深色背景
{0} · Paused|{0} · ພັກໄວ້|{0} · หยุดชั่วคราว|{0} · En pause|{0} · 已暂停
{0} on {1}|{0} ໃນ {1}|{0} ที่ {1}|{0} sur {1}|{1} 上的 {0}
OK|ຕົກລົງ|ตกลง|OK|好
Allow Horizon to {0}?|ອະນຸຍາດໃຫ້ Horizon {0} ບໍ?|อนุญาตให้ Horizon {0} ไหม|Autoriser Horizon à {0} ?|允许 Horizon {0}？
unlock Horizon|ປົດລັອກ Horizon|ปลดล็อก Horizon|déverrouiller Horizon|解锁 Horizon
show a saved password|ສະແດງລະຫັດຜ່ານທີ່ບັນທຶກໄວ້|แสดงรหัสผ่านที่บันทึกไว้|afficher un mot de passe enregistré|显示已保存的密码
copy a saved password|ສຳເນົາລະຫັດຜ່ານທີ່ບັນທຶກໄວ້|คัดลอกรหัสผ่านที่บันทึกไว้|copier un mot de passe enregistré|复制已保存的密码
change a saved password|ປ່ຽນລະຫັດຜ່ານທີ່ບັນທຶກໄວ້|เปลี่ยนรหัสผ่านที่บันทึกไว้|modifier un mot de passe enregistré|更改已保存的密码
delete a saved password|ລຶບລະຫັດຜ່ານທີ່ບັນທຶກໄວ້|ลบรหัสผ่านที่บันทึกไว้|supprimer un mot de passe enregistré|删除已保存的密码
fill in your password for {0}|ໃສ່ລະຫັດຜ່ານຂອງທ່ານສຳລັບ {0}|กรอกรหัสผ่านของคุณสำหรับ {0}|remplir votre mot de passe pour {0}|填写您在 {0} 的密码
Using the list that came with Horizon: {0} suspected dangerous sites. A newer one is downloaded as soon as possible.|ໃຊ້ລາຍຊື່ທີ່ມາກັບ Horizon: {0} ເວັບທີ່ສົງໄສວ່າອັນຕະລາຍ. ຈະດາວໂຫຼດລາຍຊື່ໃໝ່ໄວທີ່ສຸດ.|ใช้รายชื่อที่มากับ Horizon: {0} เว็บไซต์ที่น่าสงสัยว่าอันตราย จะดาวน์โหลดรายชื่อใหม่โดยเร็วที่สุด|Liste fournie avec Horizon : {0} sites suspects. Une plus récente sera téléchargée dès que possible.|正在使用 Horizon 自带的列表：{0} 个可疑危险网站。将尽快下载更新的列表。
Horizon has to know that it is you|Horizon ຕ້ອງຮູ້ວ່າແມ່ນທ່ານ|Horizon ต้องรู้ว่าเป็นคุณ|Horizon doit savoir que c'est vous|Horizon 需要确认是您本人
This Mac has no Touch ID. Sign out, then sign in with your Talio password. After that Horizon can ask for it here.|Mac ນີ້ບໍ່ມີ Touch ID. ອອກຈາກລະບົບ, ແລ້ວເຂົ້າດ້ວຍລະຫັດຜ່ານ Talio. ຈາກນັ້ນ Horizon ຈະຖາມລະຫັດຢູ່ນີ້ໄດ້.|Mac นี้ไม่มี Touch ID ออกจากระบบ แล้วเข้าด้วยรหัสผ่าน Talio จากนั้น Horizon จะถามรหัสที่นี่ได้|Ce Mac n'a pas Touch ID. Déconnectez-vous, puis connectez-vous avec votre mot de passe Talio. Horizon pourra ensuite le demander ici.|此 Mac 没有触控 ID。请退出，然后用 Talio 密码登录。之后 Horizon 可以在此询问密码。
Enter your Talio password.|ໃສ່ລະຫັດຜ່ານ Talio ຂອງທ່ານ.|กรอกรหัสผ่าน Talio ของคุณ|Saisissez votre mot de passe Talio.|请输入您的 Talio 密码。
Talio password|ລະຫັດຜ່ານ Talio|รหัสผ่าน Talio|Mot de passe Talio|Talio 密码
That password is not right.|ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ.|รหัสผ่านไม่ถูกต้อง|Ce mot de passe est incorrect.|密码不正确。
Too many tries. Wait {0} minutes.|ລອງຫຼາຍເກີນໄປ. ລໍຖ້າ {0} ນາທີ.|ลองหลายครั้งเกินไป รอ {0} นาที|Trop d'essais. Attendez {0} minutes.|尝试次数过多。请等待 {0} 分钟。
Use your Talio password to continue.|ໃຊ້ລະຫັດຜ່ານ Talio ເພື່ອສືບຕໍ່.|ใช้รหัสผ่าน Talio เพื่อดำเนินการต่อ|Utilisez votre mot de passe Talio pour continuer.|使用 Talio 密码继续。
is now full screen. Press Esc to leave.|ເຕັມຈໍແລ້ວ. ກົດ Esc ເພື່ອອອກ.|เต็มจอแล้ว กด Esc เพื่อออก|est en plein écran. Appuyez sur Esc pour quitter.|已全屏显示。按 Esc 退出。
Secure tunnel (Cloudflare)|ອຸໂມງປອດໄພ (Cloudflare)|อุโมงค์ปลอดภัย (Cloudflare)|Tunnel sécurisé (Cloudflare)|安全隧道 (Cloudflare)
Company VPN|VPN ຂອງບໍລິສັດ|VPN ของบริษัท|VPN d'entreprise|公司 VPN
Cloudflare team name|ຊື່ທີມ Cloudflare|ชื่อทีม Cloudflare|Nom d'équipe Cloudflare|Cloudflare 团队名称
Only for a company tunnel. Your administrator knows it.|ສະເພາະອຸໂມງຂອງບໍລິສັດ. ຜູ້ດູແລລະບົບຂອງທ່ານຮູ້ຊື່ນີ້.|เฉพาะอุโมงค์ของบริษัท ผู้ดูแลระบบของคุณทราบชื่อนี้|Seulement pour un tunnel d'entreprise. Votre administrateur le connaît.|仅用于公司隧道。您的管理员知道此名称。
Connect|ເຊື່ອມຕໍ່|เชื่อมต่อ|Connecter|连接
Disconnect|ຕັດການເຊື່ອມຕໍ່|ตัดการเชื่อมต่อ|Déconnecter|断开连接
Open Cloudflare|ເປີດ Cloudflare|เปิด Cloudflare|Ouvrir Cloudflare|打开 Cloudflare
Check again|ກວດອີກຄັ້ງ|ตรวจอีกครั้ง|Vérifier à nouveau|再次检查
One moment...|ລໍຖ້າບຶດໜຶ່ງ...|รอสักครู่...|Un instant...|请稍候...
Connecting...|ກຳລັງເຊື່ອມຕໍ່...|กำลังเชื่อมต่อ...|Connexion...|正在连接...
Off. Cloudflare's free Mac app is needed for it. Install it, then come back here.|ປິດຢູ່. ຕ້ອງໃຊ້ແອັບ Mac ຟຣີຂອງ Cloudflare. ຕິດຕັ້ງ, ແລ້ວກັບມາທີ່ນີ້.|ปิดอยู่ ต้องใช้แอป Mac ฟรีของ Cloudflare ติดตั้งแล้วกลับมาที่นี่|Désactivé. L'app Mac gratuite de Cloudflare est nécessaire. Installez-la, puis revenez ici.|已关闭。需要 Cloudflare 的免费 Mac 应用。请安装后返回此处。
Off. The Cloudflare app on this Mac is not signed by Cloudflare, so Horizon does not use it. Remove it and install it again.|ປິດຢູ່. ແອັບ Cloudflare ໃນ Mac ນີ້ບໍ່ໄດ້ລົງລາຍເຊັນໂດຍ Cloudflare, Horizon ຈຶ່ງບໍ່ໃຊ້. ລຶບແລ້ວຕິດຕັ້ງໃໝ່.|ปิดอยู่ แอป Cloudflare ใน Mac นี้ไม่ได้ลงนามโดย Cloudflare Horizon จึงไม่ใช้ ลบแล้วติดตั้งใหม่|Désactivé. L'app Cloudflare de ce Mac n'est pas signée par Cloudflare, donc Horizon ne l'utilise pas. Supprimez-la et réinstallez-la.|已关闭。此 Mac 上的 Cloudflare 应用没有 Cloudflare 的签名，因此 Horizon 不使用它。请删除后重新安装。
Off. This Mac has not joined yet. Type your company's Cloudflare team name and press Connect, or set it up in the Cloudflare app.|ປິດຢູ່. Mac ນີ້ຍັງບໍ່ໄດ້ເຂົ້າຮ່ວມ. ພິມຊື່ທີມ Cloudflare ຂອງບໍລິສັດແລ້ວກົດເຊື່ອມຕໍ່, ຫຼື ຕັ້ງຄ່າໃນແອັບ Cloudflare.|ปิดอยู่ Mac นี้ยังไม่ได้เข้าร่วม พิมพ์ชื่อทีม Cloudflare ของบริษัทแล้วกดเชื่อมต่อ หรือตั้งค่าในแอป Cloudflare|Désactivé. Ce Mac n'est pas encore inscrit. Saisissez le nom d'équipe Cloudflare de votre entreprise et appuyez sur Connecter, ou configurez-le dans l'app Cloudflare.|已关闭。此 Mac 尚未加入。请输入公司的 Cloudflare 团队名称并按“连接”，或在 Cloudflare 应用中设置。
Finish the sign-in in the page that opened, then press Connect again.|ເຂົ້າລະບົບໃຫ້ສຳເລັດໃນໜ້າທີ່ເປີດ, ແລ້ວກົດເຊື່ອມຕໍ່ອີກຄັ້ງ.|เข้าระบบให้เสร็จในหน้าที่เปิด แล้วกดเชื่อมต่ออีกครั้ง|Terminez la connexion dans la page ouverte, puis appuyez à nouveau sur Connecter.|请在打开的页面中完成登录，然后再次按“连接”。
Off. Your traffic takes the usual way.|ປິດຢູ່. ຂໍ້ມູນຂອງທ່ານໄປທາງປົກກະຕິ.|ปิดอยู่ ข้อมูลของคุณไปทางปกติ|Désactivé. Votre trafic suit le chemin habituel.|已关闭。您的流量走常规线路。
The Cloudflare app says it is connected, but Horizon's traffic does not go through the tunnel. You are not protected by it.|ແອັບ Cloudflare ບອກວ່າເຊື່ອມຕໍ່ແລ້ວ, ແຕ່ຂໍ້ມູນຂອງ Horizon ບໍ່ຜ່ານອຸໂມງ. ທ່ານບໍ່ໄດ້ຮັບການປົກປ້ອງ.|แอป Cloudflare แจ้งว่าเชื่อมต่อแล้ว แต่ข้อมูลของ Horizon ไม่ผ่านอุโมงค์ คุณไม่ได้รับการป้องกัน|L'app Cloudflare indique être connectée, mais le trafic de Horizon ne passe pas par le tunnel. Vous n'êtes pas protégé.|Cloudflare 应用显示已连接，但 Horizon 的流量未通过隧道。您未受其保护。
The Cloudflare app did not answer. Open it and look there.|ແອັບ Cloudflare ບໍ່ຕອບ. ເປີດເບິ່ງຢູ່ນັ້ນ.|แอป Cloudflare ไม่ตอบ เปิดแอปแล้วดูที่นั่น|L'app Cloudflare n'a pas répondu. Ouvrez-la pour vérifier.|Cloudflare 应用没有响应。请打开它查看。
On. Cloudflare confirms that Horizon's traffic is encrypted to its network{0}.|ເປີດຢູ່. Cloudflare ຢືນຢັນວ່າຂໍ້ມູນຂອງ Horizon ຖືກເຂົ້າລະຫັດໄປຫາເຄືອຂ່າຍຂອງຕົນ{0}.|เปิดอยู่ Cloudflare ยืนยันว่าข้อมูลของ Horizon ถูกเข้ารหัสไปยังเครือข่ายของตน{0}|Activé. Cloudflare confirme que le trafic de Horizon est chiffré jusqu'à son réseau{0}.|已开启。Cloudflare 确认 Horizon 的流量已加密传输至其网络{0}。
On, with your company's rules. Cloudflare confirms that Horizon's traffic is encrypted to its network{0}.|ເປີດຢູ່, ດ້ວຍກົດຂອງບໍລິສັດທ່ານ. Cloudflare ຢືນຢັນວ່າຂໍ້ມູນຂອງ Horizon ຖືກເຂົ້າລະຫັດໄປຫາເຄືອຂ່າຍຂອງຕົນ{0}.|เปิดอยู่ ตามกฎของบริษัทคุณ Cloudflare ยืนยันว่าข้อมูลของ Horizon ถูกเข้ารหัสไปยังเครือข่ายของตน{0}|Activé, avec les règles de votre entreprise. Cloudflare confirme que le trafic de Horizon est chiffré jusqu'à son réseau{0}.|已开启，并采用贵公司的规则。Cloudflare 确认 Horizon 的流量已加密传输至其网络{0}。
where it came from|ບ່ອນທີ່ມັນມາ|แหล่งที่มา|sa provenance|其来源
Search the web for "{0}"|ຄົ້ນຫາ "{0}" ໃນເວັບ|ค้นหา "{0}" ในเว็บ|Rechercher "{0}" sur le web|在网上搜索“{0}”
About Horizon Browser|ກ່ຽວກັບ Horizon Browser|เกี่ยวกับ Horizon Browser|À propos d'Horizon Browser|关于 Horizon Browser
Hide Horizon Browser|ເຊື່ອງ Horizon Browser|ซ่อน Horizon Browser|Masquer Horizon Browser|隐藏 Horizon Browser
Hide others|ເຊື່ອງອັນອື່ນ|ซ่อนอื่นๆ|Masquer les autres|隐藏其他
Show all|ສະແດງທັງໝົດ|แสดงทั้งหมด|Tout afficher|全部显示
Quit Horizon Browser|ອອກຈາກ Horizon Browser|ออกจาก Horizon Browser|Quitter Horizon Browser|退出 Horizon Browser
Window|ໜ້າຕ່າງ|หน้าต่าง|Fenêtre|窗口
Newest is {0}|ໃໝ່ສຸດແມ່ນ {0}|ล่าสุดคือ {0}|La dernière est {0}|最新为 {0}
History, open tabs and passwords|ປະຫວັດ, ແທັບ ແລະ ລະຫັດຜ່ານ|ประวัติ แท็บ และรหัสผ่าน|Historique, onglets et mots de passe|历史记录、标签页和密码
Presentations and slide shows|ການນຳສະເໜີ ແລະ ສະໄລ້|งานนำเสนอและสไลด์|Présentations et diaporamas|演示文稿和幻灯片
Flowcharts and org charts|ຜັງງານ ແລະ ຜັງອົງກອນ|ผังงานและผังองค์กร|Diagrammes et organigrammes|流程图和组织结构图
Spreadsheets and data|ຕາຕະລາງ ແລະ ຂໍ້ມູນ|ตารางและข้อมูล|Tableurs et données|电子表格和数据
Read, organize and protect PDFs|ອ່ານ, ຈັດການ ແລະ ປ້ອງກັນ PDF|อ่าน จัดการ และป้องกัน PDF|Lire, organiser et protéger des PDF|阅读、整理和保护 PDF
Letters, reports and documents|ຈົດໝາຍ, ລາຍງານ ແລະ ເອກະສານ|จดหมาย รายงาน และเอกสาร|Lettres, rapports et documents|信函、报告和文档
Email, calendar and contacts|ອີເມວ, ປະຕິທິນ ແລະ ລາຍຊື່ຕິດຕໍ່|อีเมล ปฏิทิน และรายชื่อติดต่อ|E-mail, agenda et contacts|电子邮件、日历和联系人
Courier is MailCraft, made by UCS Labs. It is still a test version, so keep your usual email program too.|Courier ແມ່ນ MailCraft ສ້າງໂດຍ UCS Labs. ມັນຍັງເປັນລຸ້ນທົດລອງ, ສະນັ້ນໃຫ້ໃຊ້ໂປຣແກຣມອີເມວເກົ່າຂອງທ່ານຕໍ່ໄປນຳ.|Courier คือ MailCraft สร้างโดย UCS Labs ยังเป็นรุ่นทดลอง จึงควรเก็บโปรแกรมอีเมลเดิมไว้ใช้ด้วย|Courier est MailCraft, créé par UCS Labs. C'est encore une version de test : gardez aussi votre logiciel de messagerie habituel.|Courier 就是 UCS Labs 开发的 MailCraft。它仍是测试版，请同时保留您常用的邮件程序。
Plan and simulate networks|ວາງແຜນ ແລະ ຈຳລອງເຄືອຂ່າຍ|วางแผนและจำลองเครือข่าย|Planifier et simuler des réseaux|规划和模拟网络
Open {0}|ເປີດ {0}|เปิด {0}|Ouvrir {0}|打开 {0}
Update {0}|ອັບເດດ {0}|อัปเดต {0}|Mettre à jour {0}|更新 {0}
Get {0}|ຕິດຕັ້ງ {0}|ติดตั้ง {0}|Installer {0}|获取 {0}
Cancel {0}|ຍົກເລີກ {0}|ยกเลิก {0}|Annuler {0}|取消 {0}
More for {0}|ເພີ່ມເຕີມສຳລັບ {0}|เพิ่มเติมสำหรับ {0}|Plus pour {0}|{0} 的更多选项
Apps launcher|ໜ້າແອັບ|หน้าแอป|Page des applis|应用页面
Minimize|ຫຍໍ້ໜ້າຕ່າງ|ย่อหน้าต่าง|Réduire dans le Dock|最小化
Bring all to front|ນຳທັງໝົດມາໜ້າ|นำทั้งหมดมาด้านหน้า|Tout ramener au premier plan|全部前置
Main|ຫຼັກ|หลัก|Principal|主要
{0} of {1}|{0} ຈາກ {1}|{0} จาก {1}|{0} sur {1}|{0} / {1}
All apps|ທຸກແອັບ|แอปทั้งหมด|Toutes les applis|所有应用
Online|ອອນລາຍ|ออนไลน์|En ligne|在线
1 app|1 ແອັບ|1 แอป|1 appli|1 个应用
{0} apps|{0} ແອັບ|{0} แอป|{0} applis|{0} 个应用
No internet right now. The apps open again when you are back online.|ຕອນນີ້ບໍ່ມີອິນເຕີເນັດ. ແອັບຈະເປີດໄດ້ອີກເມື່ອອິນເຕີເນັດກັບມາ.|ตอนนี้ไม่มีอินเทอร์เน็ต แอปจะเปิดได้อีกเมื่อกลับมาออนไลน์|Pas d'internet pour le moment. Les applis s'ouvriront de nouveau quand la connexion revient.|当前没有网络。恢复联网后应用即可再次打开。
Try slides, letter or budget|ລອງ ສະໄລ້, ຈົດໝາຍ ຫຼື ງົບປະມານ|ลอง สไลด์ จดหมาย หรือ งบประมาณ|Essayez diapos, lettre ou budget|试试 幻灯片、信件或预算
Find an Aegis app|ຊອກຫາແອັບ Aegis|ค้นหาแอป Aegis|Chercher une appli Aegis|查找 Aegis 应用
No Aegis app matches that. Try what you want to make, like a letter or a chart.|ບໍ່ມີແອັບ Aegis ທີ່ກົງກັນ. ລອງພິມສິ່ງທີ່ທ່ານຢາກເຮັດ ເຊັ່ນ ຈົດໝາຍ.|ไม่มีแอป Aegis ที่ตรงกัน ลองพิมพ์สิ่งที่คุณอยากทำ เช่น จดหมาย|Aucune appli Aegis ne correspond. Essayez ce que vous voulez créer, comme une lettre.|没有匹配的 Aegis 应用。试试输入您想做的内容，例如信函。
Needs internet|ຕ້ອງໃຊ້ອິນເຕີເນັດ|ต้องใช้อินเทอร์เน็ต|Nécessite internet|需要网络
Save {0} on this Mac|ບັນທຶກ {0} ໃນ Mac ນີ້|บันทึก {0} ใน Mac นี้|Enregistrer {0} sur ce Mac|将 {0} 保存到此 Mac
Remove {0} from this Mac|ລຶບ {0} ອອກຈາກ Mac ນີ້|ลบ {0} ออกจาก Mac นี้|Supprimer {0} de ce Mac|从此 Mac 移除 {0}
There is not enough space on this Mac.|ບ່ອນຫວ່າງໃນ Mac ນີ້ບໍ່ພໍ.|พื้นที่ใน Mac นี้ไม่พอ|Il n'y a pas assez d'espace sur ce Mac.|此 Mac 空间不足。
The download did not work. Check the internet and try again.|ດາວໂຫຼດບໍ່ໄດ້. ກວດເບິ່ງອິນເຕີເນັດ ແລ້ວລອງໃໝ່.|ดาวน์โหลดไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่|Le téléchargement a échoué. Vérifiez internet et réessayez.|下载失败。请检查网络后重试。
{0} downloaded. Drag it into Applications to finish.|ດາວໂຫຼດ {0} ແລ້ວ. ລາກໄປໃສ່ Applications ເພື່ອໃຫ້ສຳເລັດ.|ดาวน์โหลด {0} แล้ว ลากไปที่ Applications เพื่อให้เสร็จ|{0} est téléchargée. Glissez-la dans Applications pour terminer.|{0} 已下载。将其拖到“应用程序”即可完成。
{0} could not be opened. Is it still in the Applications folder?|ເປີດ {0} ບໍ່ໄດ້. ມັນຍັງຢູ່ໃນ Applications ບໍ?|เปิด {0} ไม่ได้ ยังอยู่ใน Applications ไหม|{0} n'a pas pu être ouverte. Est-elle encore dans Applications ?|无法打开 {0}。它还在“应用程序”文件夹中吗？
Choose what to share with {0}|ເລືອກສິ່ງທີ່ຈະແບ່ງປັນກັບ {0}|เลือกสิ่งที่จะแชร์กับ {0}|Choisissez ce que vous partagez avec {0}|选择要与 {0} 共享的内容
`;
// On Windows a text says something else where the Mac works in another way: the text above | then the five languages.
// In every other text only the word Mac becomes PC (see onWindows).
const WINDOWS = `
Mac app|Windows app|ແອັບ Windows|แอป Windows|Appli Windows|Windows 应用
Same as Mac|Same as Windows|ຄືກັບ Windows|เหมือนกับ Windows|Comme Windows|与 Windows 相同
Runs here without its Mac app|Runs here without its Windows app|ເຮັດວຽກຢູ່ນີ້ໂດຍບໍ່ມີແອັບ Windows|ทำงานที่นี่โดยไม่มีแอป Windows|Fonctionne ici sans son appli Windows|在此运行，未安装其 Windows 应用
The newest version has no Mac download yet.|There is no Windows version of it yet.|ຍັງບໍ່ມີເວີຊັນສຳລັບ Windows.|ยังไม่มีเวอร์ชันสำหรับ Windows|Il n'y a pas encore de version pour Windows.|尚无 Windows 版本。
Show in Finder|Show in folder|ສະແດງໃນໂຟນເດີ|แสดงในโฟลเดอร์|Afficher dans le dossier|在文件夹中显示
Drag {0} into Applications|{0} is in your Downloads folder|{0} ຢູ່ໃນໂຟນເດີ Downloads|{0} อยู่ในโฟลเดอร์ Downloads|{0} est dans votre dossier Téléchargements|{0} 在“下载”文件夹中
{0} downloaded. Drag it into Applications to finish.|{0} is in your Downloads folder|{0} ຢູ່ໃນໂຟນເດີ Downloads|{0} อยู่ในโฟลเดอร์ Downloads|{0} est dans votre dossier Téléchargements|{0} 在“下载”文件夹中
{0} could not be opened. Is it still in the Applications folder?|{0} could not be opened. Install it again.|ເປີດ {0} ບໍ່ໄດ້. ຕິດຕັ້ງໃໝ່.|เปิด {0} ไม่ได้ ติดตั้งใหม่|{0} n'a pas pu être ouverte. Réinstallez-la.|无法打开 {0}。请重新安装。
The app goes to the Trash. Its settings stay on this Mac, so they are back if you get it again.|The app is removed. Its settings stay on this PC, so they are back if you get it again.|ແອັບຈະຖືກລຶບ. ການຕັ້ງຄ່າຍັງຢູ່ໃນ PC ນີ້, ຕິດຕັ້ງໃໝ່ກໍໄດ້ຄືນ.|แอปจะถูกลบ การตั้งค่ายังอยู่ใน PC นี้ ติดตั้งใหม่ก็ได้คืน|L'appli est supprimée. Ses réglages restent sur ce PC et reviennent si vous la réinstallez.|应用将被移除。其设置保留在此 PC 上，重新安装后即可恢复。
{0} is in the Trash|{0} is removed|ລຶບ {0} ແລ້ວ|ลบ {0} แล้ว|{0} est supprimée|{0} 已移除
{0} could not be removed. In Finder, open Applications and drag it to the Trash.|{0} could not be removed. Remove it in Windows Settings, under Apps.|ລຶບ {0} ບໍ່ໄດ້. ລຶບໃນ Settings ຂອງ Windows, ທີ່ Apps.|ลบ {0} ไม่ได้ ให้ลบใน Settings ของ Windows ที่ Apps|{0} n'a pas pu être supprimée. Supprimez-la dans les Paramètres de Windows, sous Applications.|无法移除 {0}。请在 Windows 设置的“应用”中移除。
Needs Touch ID, or a sign-in with your Talio password|Needs a sign-in with your Talio password|ຕ້ອງເຂົ້າລະບົບດ້ວຍລະຫັດຜ່ານ Talio|ต้องเข้าระบบด้วยรหัสผ่าน Talio|Nécessite une connexion avec votre mot de passe Talio|需要使用 Talio 密码登录
This Mac has no Touch ID. Sign out, then sign in with your Talio password. After that Horizon can ask for it here.|Sign out, then sign in with your Talio password. After that Horizon can ask for it here.|ອອກຈາກລະບົບ, ແລ້ວເຂົ້າດ້ວຍລະຫັດຜ່ານ Talio. ຈາກນັ້ນ Horizon ຈະຖາມລະຫັດຢູ່ນີ້ໄດ້.|ออกจากระบบ แล้วเข้าด้วยรหัสผ่าน Talio จากนั้น Horizon จะถามรหัสที่นี่ได้|Déconnectez-vous, puis connectez-vous avec votre mot de passe Talio. Horizon pourra ensuite le demander ici.|请退出，然后用 Talio 密码登录。之后 Horizon 可以在此询问密码。
Your saved passwords could not be opened. Quit Horizon, open it again, and click Always Allow when macOS asks about the Keychain.|Your saved passwords could not be opened. They open only in the Windows account that saved them.|ເປີດລະຫັດຜ່ານທີ່ບັນທຶກໄວ້ບໍ່ໄດ້. ເປີດໄດ້ສະເພາະໃນບັນຊີ Windows ທີ່ບັນທຶກໄວ້.|เปิดรหัสผ่านที่บันทึกไว้ไม่ได้ เปิดได้เฉพาะในบัญชี Windows ที่บันทึกไว้|Impossible d'ouvrir vos mots de passe. Ils ne s'ouvrent que dans le compte Windows qui les a enregistrés.|无法打开已保存的密码。只有保存它们的 Windows 帐户才能打开。
Horizon cannot use the Keychain on this Mac, so passwords cannot be saved.|Horizon cannot encrypt on this PC, so passwords cannot be saved.|Horizon ເຂົ້າລະຫັດໃນ PC ນີ້ບໍ່ໄດ້, ຈຶ່ງບັນທຶກລະຫັດຜ່ານບໍ່ໄດ້.|Horizon เข้ารหัสบน PC นี้ไม่ได้ จึงบันทึกรหัสผ่านไม่ได้|Horizon ne peut pas chiffrer sur ce PC : les mots de passe ne peuvent pas être enregistrés.|Horizon 无法在此 PC 上加密，因此无法保存密码。
Encrypted on this Mac with a key in your Keychain. To bring passwords from Chrome or Edge, export them there as a CSV file, then import it here.|Encrypted on this PC with a key of your Windows account. To bring passwords from Chrome or Edge, export them there as a CSV file, then import it here.|ເຂົ້າລະຫັດໃນ PC ນີ້ດ້ວຍກະແຈຂອງບັນຊີ Windows. ເພື່ອນຳລະຫັດຜ່ານຈາກ Chrome ຫຼື Edge, ສົ່ງອອກເປັນໄຟລ໌ CSV ແລ້ວນຳເຂົ້າທີ່ນີ້.|เข้ารหัสบน PC นี้ด้วยกุญแจของบัญชี Windows ถ้าจะนำรหัสผ่านจาก Chrome หรือ Edge ให้ส่งออกเป็นไฟล์ CSV แล้วนำเข้าที่นี่|Chiffrés sur ce PC avec une clé de votre compte Windows. Pour récupérer ceux de Chrome ou Edge, exportez-les en CSV puis importez le fichier ici.|使用您的 Windows 帐户密钥在此 PC 上加密。要从 Chrome 或 Edge 导入密码，请在那里导出 CSV 文件，然后在此导入。
Off. Cloudflare's free Mac app is needed for it. Install it, then come back here.|Off. Cloudflare's free Windows app is needed for it. Install it, then come back here.|ປິດຢູ່. ຕ້ອງໃຊ້ແອັບ Windows ຟຣີຂອງ Cloudflare. ຕິດຕັ້ງ, ແລ້ວກັບມາທີ່ນີ້.|ปิดอยู่ ต้องใช้แอป Windows ฟรีของ Cloudflare ติดตั้งแล้วกลับมาที่นี่|Désactivé. L'app Windows gratuite de Cloudflare est nécessaire. Installez-la, puis revenez ici.|已关闭。需要 Cloudflare 的免费 Windows 应用。请安装后返回此处。
`;
const LANGS = ['en', 'la', 'th', 'fr', 'zh'], small = (s) => s.toLowerCase();
const exact = new Map(), forms = [], instead = new Map(WINDOWS.split('\n').filter(Boolean).map(l => { const all = l.split('|'); return [small(all[0]), all.slice(1)]; }));
const BIN = [['the Trash', 'the Recycle Bin'], ['Trash', 'Recycle Bin'], ['ถังขยะ', 'ถังรีไซเคิล'], ['废纸篓', '回收站']];
const onWindows = (all) => instead.get(small(all[0])) || all.map(t => BIN.reduce((x, [a, b]) => x.split(a).join(b), t.replace(/\bMac\b/g, 'PC')));
let win = typeof process === 'object' && process.versions?.node ? process.platform === 'win32' : /Windows/.test(root.navigator?.userAgent || '');
const MAC = /\bMac\b|macOS|Touch ID|Keychain|Trash|Finder|Applications/; // only these texts are different, so English stays quick
for (const line of LINES.split('\n')) {
    if (!line) continue;
    const all = line.split('|'); exact.set(small(all[0]), all);
    if (all[0].includes('{0}')) forms.push([new RegExp('^' + all[0].split(/\{\d\}/).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$', 's'), all]);
}
forms.sort((a, b) => b[1][0].length - a[1][0].length); // the longest, most exact form first
let at = 0;
const fixed = (text) => { // a text without names or numbers in it
    const key = small(text), all = exact.get(key); if (all) return (win ? onWindows(all) : all)[at];
    if (key.endsWith('...')) { const short = exact.get(key.slice(0, -3)); if (short) return short[at] + '...'; }
    return null;
};
const W = {
    lang: () => LANGS[at],
    use: (lang) => { at = Math.max(0, LANGS.indexOf(lang)); },
    knows: (text) => typeof text === 'string' && fixed(text) !== null,
    // tr(text): the text in the chosen language. Only for Horizon's own words, never for what a website or a person wrote.
    tr: (text) => {
        if (typeof text !== 'string' || !text || (!at && !(win && MAC.test(text)))) return text;
        const one = fixed(text); if (one !== null) return one;
        for (const [form, all] of forms) { const m = form.exec(text); if (m) return (win ? onWindows(all) : all)[at].replace(/\{(\d)\}/g, (_x, n) => m[Number(n) + 1]); }
        return text;
    },
    locale: () => ['en-GB', 'lo-LA', 'th-TH', 'fr-FR', 'zh-CN'][at],
    // Horizon's own words that are not in the list above (the sign-in page)
    here: (text) => win ? BIN.reduce((x, [a, b]) => x.split(a).join(b), text.replace(/\bMac\b/g, 'PC')) : text,
    // A shortcut as this computer writes it: \u21e7\u2318N is Ctrl+Shift+N
    keys: (k) => !win ? k : { '\u2318Y': 'Ctrl+H', '\u2325\u2318I': 'Ctrl+Shift+I' }[k] || `${k.includes('\u2318') ? 'Ctrl+' : ''}${k.includes('\u2325') ? 'Alt+' : ''}${k.includes('\u21e7') ? 'Shift+' : ''}${k.replace(/[\u2318\u2325\u21e7]/g, '').replace('\u232b', 'Backspace')}`,
    windows: (on) => { win = on; }, // for the tests
    LINES, WINDOWS, LANGS
};
if (typeof module === 'object' && module.exports) module.exports = W; else root.horizonWords = W;
})(this);
