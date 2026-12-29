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
  openModal(`<h2>السلة</h2><p>لا توجد منتجات في السلة حاليًا. ستظهر المنتجات هنا بعد إضافتها للمتجر.</p><button class="btn btn-primary" onclick="closeModal()">متابعة التصفح</button>`);
});
document.getElementById('loginBtn').addEventListener('click', () => {
  openModal(`<h2>تسجيل الدخول</h2><p>سيتم تفعيل حسابات العملاء مع ربط قاعدة البيانات في المرحلة القادمة.</p><button class="btn btn-primary" onclick="closeModal()">حسنًا</button>`);
});
document.getElementById('menuBtn').addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  const visible = nav.style.display === 'flex';
  nav.style.display = visible ? '' : 'flex';
  nav.style.position = 'absolute'; nav.style.top = '97px'; nav.style.right = '14px'; nav.style.left = '14px'; nav.style.background = '#fff'; nav.style.padding = '16px'; nav.style.flexDirection = 'column'; nav.style.alignItems = 'stretch'; nav.style.boxShadow = '0 12px 30px #17243a22'; nav.style.borderRadius = '10px';
});
function openRequestModal(){
  openModal(`<h2>أرسل طلبًا مخصصًا</h2><p>اترك بياناتك وسنتواصل معك عند توفر المنتج المطلوب.</p><form onsubmit="submitRequest(event)"><label for="requestName">الاسم الكامل</label><input id="requestName" required placeholder="اكتب اسمك" /><label for="requestPhone">رقم الهاتف</label><input id="requestPhone" required type="tel" placeholder="مثال: 779878174" /><label for="requestDetails">ما الذي تبحث عنه؟</label><textarea id="requestDetails" rows="3" required placeholder="اكتب طلبك هنا"></textarea><button class="btn btn-primary" type="submit">إرسال الطلب</button></form>`);
}
function openCheckout(){
  openModal(`<h2>إتمام الطلب</h2><p>أدخل بياناتك واختر طريقة الدفع المناسبة.</p><form onsubmit="submitOrder(event)"><label>الاسم الكامل</label><input id="customerName" required placeholder="اسمك الكامل" /><label>رقم الهاتف</label><input id="customerPhone" required type="tel" placeholder="رقم التواصل" /><label>طريقة الدفع</label><select id="paymentMethod" onchange="showPaymentDetails()" required><option value="">اختر طريقة الدفع</option><option value="karimi">إيداع عبر بنك الكريمي</option><option value="unified">تحويل عبر الشبكة الموحدة</option></select><div id="paymentDetails"></div><label>اسم المودع / المحول</label><input id="depositorName" required placeholder="الاسم الظاهر في السند" /><label>صورة سند التحويل</label><input id="receipt" type="file" accept="image/*" required /><div class="notice">مهم: تأكد من إرسال المبلغ إلى بيانات المستلم الموضحة أعلاه، ثم أرفق صورة السند.</div><button class="btn btn-primary" type="submit">إرسال الطلب للمراجعة</button></form>`);
}
function showPaymentDetails(){
  const value = document.getElementById('paymentMethod').value;
  const el = document.getElementById('paymentDetails');
  if(value === 'karimi') el.innerHTML = `<div class="payment-box"><b>إيداع عبر بنك الكريمي</b><p>اسم المستلم: العز عبدالسلام عبدالقادر باوهاب</p><p>رقم الحساب: <strong>3186147544</strong></p></div>`;
  else if(value === 'unified') el.innerHTML = `<div class="payment-box"><b>تحويل عبر الشبكة الموحدة</b><p>اسم المستلم: العز عبدالسلام عبدالقادر باوهاب</p><p>رقم المستلم: <strong>779878174</strong></p></div>`;
  else el.innerHTML = '';
}
function submitOrder(event){
  event.preventDefault();
  openModal(`<h2>تم استلام طلبك مبدئيًا</h2><p>هذه نسخة الواجهة الأولى. بعد ربط Supabase وتيليجرام سيصل الطلب إليك مباشرة مع صورة السند.</p><button class="btn btn-primary" onclick="closeModal()">إغلاق</button>`);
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
