const SUPABASE_URL = 'https://oavmcebaypqkryfhtfgz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_8HNpcbRxmk_pS7NvpkY58A_Aemv5QPe';
const TELEGRAM_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbx5QRvzEMqxc5Gbh3G3DLkqqZe1BTin93EDfWmeea3QROYfbF_j3T0HpUE75A2y__E9/exec';

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const backdrop = document.getElementById('modalBackdrop');
const modalContent = document.getElementById('modalContent');
const cartCount = document.getElementById('cartCount');
let cart = JSON.parse(localStorage.getItem('enjaz_cart') || '[]');

function updateCart(){ cartCount.textContent = cart.length; localStorage.setItem('enjaz_cart', JSON.stringify(cart)); }
function openModal(html){ modalContent.innerHTML = html; backdrop.classList.add('show'); }
function closeModal(){ backdrop.classList.remove('show'); }

document.getElementById('closeModal').addEventListener('click', closeModal);
backdrop.addEventListener('click', e => { if(e.target === backdrop) closeModal(); });
document.getElementById('cartBtn').addEventListener('click', () => {
  if (!cart.length) {
    openModal(`<h2>السلة فارغة</h2><p>أضف منتجًا من البطاقات حتى يظهر هنا.</p><button class="btn btn-primary" onclick="closeModal()">متابعة التصفح</button>`);
    return;
  }
  const items = cart.map((item, index) => `<li>${item}<button class="remove-item" onclick="removeFromCart(${index})">حذف</button></li>`).join('');
  openModal(`<h2>سلة المشتريات</h2><ul class="cart-items">${items}</ul><button class="btn btn-primary" onclick="openCheckout()">إتمام الطلب</button><button class="btn btn-outline" onclick="closeModal()">متابعة التسوق</button>`);
});
document.getElementById('loginBtn').addEventListener('click', () => {
  openModal(`<h2>تسجيل الدخول</h2><p>سيتم تفعيل حسابات العملاء مع ربط قاعدة البيانات في المرحلة القادمة.</p><button class="btn btn-primary" onclick="closeModal()">حسنًا</button>`);
});
function openRequestModal(){
  openModal(`<h2>أرسل طلبًا مخصصًا</h2><p>اترك بياناتك وسنتواصل معك عند توفر المنتج المطلوب.</p><form onsubmit="submitRequest(event)"><label for="requestName">الاسم الكامل</label><input id="requestName" required placeholder="اكتب اسمك" /><label for="requestPhone">رقم الهاتف</label><input id="requestPhone" required type="tel" placeholder="مثال: 779878174" /><label for="requestDetails">ما الذي تبحث عنه؟</label><textarea id="requestDetails" rows="3" required placeholder="اكتب طلبك هنا"></textarea><button class="btn btn-primary" type="submit">إرسال الطلب</button></form>`);
}
function openCheckout(){
  openModal(`<h2>إتمام الطلب</h2><p>أدخل بياناتك واختر طريقة الدفع المناسبة.</p><form onsubmit="submitOrder(event)"><label>الاسم الكامل</label><input id="customerName" required placeholder="اسمك الكامل" /><label>رقم الهاتف</label><input id="customerPhone" required type="tel" placeholder="رقم التواصل" /><label>البريد الإلكتروني لاستلام المنتج</label><input id="customerEmail" required type="email" placeholder="name@example.com" /><label>طريقة الدفع</label><select id="paymentMethod" onchange="showPaymentDetails()" required><option value="">اختر طريقة الدفع</option><option value="karimi">إيداع عبر بنك الكريمي</option><option value="unified">تحويل عبر الشبكة الموحدة</option></select><div id="paymentDetails"></div><label>اسم المودع / المحول</label><input id="depositorName" required placeholder="الاسم الظاهر في السند" /><label>صورة سند التحويل</label><input id="receipt" type="file" accept="image/*" required /><div class="notice">مهم: تأكد من إرسال المبلغ إلى بيانات المستلم الموضحة أعلاه، ثم أرفق صورة السند.</div><button class="btn btn-primary" type="submit">إرسال الطلب للمراجعة</button></form>`);
}
function showPaymentDetails(){
  const value = document.getElementById('paymentMethod').value;
  const el = document.getElementById('paymentDetails');
  if(value === 'karimi') el.innerHTML = `<div class="payment-box"><b>إيداع عبر بنك الكريمي</b><p>اسم المستلم: العز عبدالسلام عبدالقادر باوهاب</p><p>رقم الحساب: <strong>3186147544</strong></p></div>`;
  else if(value === 'unified') el.innerHTML = `<div class="payment-box"><b>تحويل عبر الشبكة الموحدة</b><p>اسم المستلم: العز عبدالسلام عبدالقادر باوهاب</p><p>رقم المستلم: <strong>779878174</strong></p></div>`;
  else el.innerHTML = '';
}
async function submitOrder(event){
  event.preventDefault();
  const button = event.target.querySelector('button[type=submit]');
  button.disabled = true;
  button.textContent = 'جارٍ إرسال الطلب...';
  try {
    const file = document.getElementById('receipt').files[0];
    if (!file) throw new Error('اختر صورة السند أولًا');
    const orderId = crypto.randomUUID();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const receiptPath = `${orderId}-${safeName}`;
    const { error: uploadError } = await sb.storage.from('receipts').upload(receiptPath, file, { contentType: file.type || 'image/jpeg', upsert: false });
    if (uploadError) throw new Error(`تعذر رفع صورة السند: ${uploadError.message}`);
    const order = {
      id: orderId,
      customer_name: document.getElementById('customerName').value.trim(),
      phone: document.getElementById('customerPhone').value.trim(),
      customer_email: document.getElementById('customerEmail').value.trim(),
      payment_method: document.getElementById('paymentMethod').value,
      depositor_name: document.getElementById('depositorName').value.trim(),
      receipt_path: receiptPath,
      status: 'pending'
    };
    const { error: saveError } = await sb.from('orders').insert(order);
    if (saveError) throw new Error(`تعذر حفظ الطلب: ${saveError.message}`);
    // إرسال إشعار تيليجرام عبر Google Apps Script
    await fetch(TELEGRAM_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...order, items: [...cart] })
    });
    cart = []; updateCart();
    openModal(`<h2>تم إرسال طلبك بنجاح</h2><p>رقم الطلب: <b>${orderId.slice(0, 8)}</b></p><p>سيتم التحقق من السند والتواصل معك بعد مراجعة الدفع.</p><button class="btn btn-primary" onclick="closeModal()">إغلاق</button>`);
  } catch (error) {
    button.disabled = false; button.textContent = 'إرسال الطلب للمراجعة';
    openModal(`<h2>تعذر إرسال الطلب</h2><p>${error.message || 'حدث خطأ غير متوقع، حاول مرة أخرى.'}</p><button class="btn btn-primary" onclick="closeModal()">إغلاق</button>`);
  }
}
function submitRequest(event){
  event.preventDefault();
  openModal(`<h2>تم إرسال طلبك</h2><p>شكرًا لك. سيتم التواصل معك عند توفر المنتج المطلوب.</p><button class="btn btn-primary" onclick="closeModal()">إغلاق</button>`);
}
window.openRequestModal = openRequestModal;
window.openCheckout = openCheckout;
window.showPaymentDetails = showPaymentDetails;
window.submitOrder = submitOrder;
window.submitRequest = submitRequest;
updateCart();

function addToCart(productName){
  cart.push(productName);
  updateCart();
  openModal(`<h2>تمت الإضافة للسلة</h2><p>تمت إضافة <b>${productName}</b> إلى سلتك بنجاح.</p><button class="btn btn-primary" onclick="closeModal()">متابعة التسوق</button>`);
}
window.addToCart = addToCart;

function removeFromCart(index){ cart.splice(index,1); updateCart(); document.getElementById('cartBtn').click(); }
window.removeFromCart = removeFromCart;

function openOrders(){openModal('<h2>طلباتي</h2><p>أدخل بريدك الإلكتروني لعرض طلباتك وحالتها.</p><input type="email" placeholder="name@example.com" style="width:100%;padding:13px;border:1px solid #d9e5e8;border-radius:10px"><button class="btn btn-primary" style="margin-top:12px" onclick="openModal(\'<h2>طلباتي</h2><p>ستظهر طلباتك هنا بعد تفعيل حساب العميل.</p>\')">متابعة</button>')}
function openSearch(){openModal('<h2>البحث</h2><input placeholder="ابحث عن كتاب أو قالب..." style="width:100%;padding:13px;border:1px solid #d9e5e8;border-radius:10px">')}
function openCategories(){openModal('<h2>الأقسام</h2><div class="popup-list"><button onclick="closeModal();document.getElementById(\'products\').scrollIntoView({behavior:\'smooth\'})">قوالب إعلانية</button><button onclick="closeModal();document.getElementById(\'products\').scrollIntoView({behavior:\'smooth\'})">كتب رقمية</button><button onclick="closeModal();document.getElementById(\'products\').scrollIntoView({behavior:\'smooth\'})">ملخصات دراسية</button><button onclick="closeModal();document.getElementById(\'products\').scrollIntoView({behavior:\'smooth\'})">ملفات إدارية</button></div>')}
function openAccount(){document.getElementById('loginBtn').click()}
window.openOrders=openOrders;window.openSearch=openSearch;window.openCategories=openCategories;window.openAccount=openAccount;
