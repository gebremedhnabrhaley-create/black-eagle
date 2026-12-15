const $ = id => document.getElementById(id);
let medicines = JSON.parse(localStorage.getItem('be_meds') || '[]');

function addMedicine() {
  let m = {
    name: $('name').value.trim(),
    unit: $('unit').value.trim(),
    batch: $('batch').value.trim(),
    expiry: $('expiry').value,
    qty: +$('qty').value || 0,
    price: +$('price').value || 0
  };
  if (!m.name || !m.unit) return alert('Enter medicine name and unit');
  medicines.push(m);
  localStorage.setItem('be_meds', JSON.stringify(medicines));
  ['name', 'unit', 'batch', 'expiry', 'qty', 'price'].forEach(id => $(id).value = '');
  render();
  refreshDropdowns();
}

function render() {
  $('meds').innerHTML = medicines.map(m =>
    `<tr><td>${m.name}</td><td>${m.batch}</td><td>${m.expiry}</td><td>${m.qty}</td><td>${m.price}</td></tr>`
  ).join('');
}

function medOptions() {
  return '<option value="">Select medicine</option>' +
    medicines.map((m, i) => `<option value="${i}">${m.name} (${m.batch})</option>`).join('');
}

function refreshDropdowns() {
  document.querySelectorAll('#items .med').forEach(sel => {
    let current = sel.value;
    sel.innerHTML = medOptions();
    sel.value = current;
  });
}

function addLine() {
  let d = document.createElement('div');
  d.className = 'grid';
  d.innerHTML = `<select class="med">${medOptions()}</select>` +
    `<input class="q" type="number" min="1" value="1">` +
    `<input class="p" type="number" placeholder="Unit price">` +
    `<input class="t" readonly placeholder="Line total">`;
  d.querySelector('.med').onchange = e => {
    let m = medicines[e.target.value];
    if (m) d.querySelector('.p').value = m.price;
    calc();
  };
  d.querySelectorAll('input').forEach(x => x.oninput = calc);
  $('items').append(d);
  calc();
}

function calc() {
  let sum = 0;
  document.querySelectorAll('#items .grid').forEach(d => {
    let n = (+d.querySelector('.q').value || 0) * (+d.querySelector('.p').value || 0);
    d.querySelector('.t').value = n.toFixed(2);
    sum += n;
  });
  $('total').textContent = sum.toFixed(2);
}

function saveCompany() {
  localStorage.setItem('be_company', JSON.stringify({
    name: $('cname').value,
    address: $('address').value,
    phone: $('phone').value,
    licence: $('licence').value,
    tin: $('tin').value
  }));
  if ($('companyTitle')) $('companyTitle').textContent = $('cname').value;
  alert('Saved locally');
}

function loadCompany() {
  let c = JSON.parse(localStorage.getItem('be_company') || 'null');
  if (!c) return;
  if (c.name) $('cname').value = c.name;
  if (c.address) $('address').value = c.address;
  if (c.phone) $('phone').value = c.phone;
  if (c.licence) $('licence').value = c.licence;
  if (c.tin) $('tin').value = c.tin;
  if ($('companyTitle') && c.name) $('companyTitle').textContent = c.name;
}

function printInvoice() {
  let lines = [...document.querySelectorAll('#items .grid')].map((d, i) => {
    let m = medicines[d.querySelector('.med').value];
    return m ? `<tr><td>${i + 1}</td><td>${m.name}</td><td>${m.unit}</td><td>${m.batch}</td><td>${m.expiry}</td><td>${d.querySelector('.q').value}</td><td>${d.querySelector('.p').value}</td><td>${d.querySelector('.t').value}</td></tr>` : '';
  }).join('');
  let w = open('', '_blank');
  w.document.write(`<h2 style="text-align:center"><u>${$('cname').value}</u></h2><center>${$('address').value}<br>Mobile: ${$('phone').value}<br>Licence: ${$('licence').value}　TIN: ${$('tin').value}<h3><u>Cash Sales Attachment</u></h3></center><p>Sales Date: ${$('date').value}　FS receipt No: ${$('receipt').value}</p><p>Buyer: ${$('buyer').value}　TIN: ${$('buyerTin').value}　Licence: ${$('buyerLicence').value}　Mobile: ${$('mobile').value}　City: ${$('city').value}</p><table border=1 cellspacing=0 cellpadding=5 width=100%><tr><th>S/No</th><th>Generic/brand name, strength and dosage</th><th>Unit</th><th>Batch no</th><th>Exp. date</th><th>Qty</th><th>Unit price</th><th>Total price</th></tr>${lines}<tr><td colspan=7>Total</td><td>${$('total').textContent}</td></tr></table><p style="margin-top:45px">I received the above items in good condition. Received by: ______________</p><p>Prepared by: ______________ Delivered by: ______________ Approved by: ______________</p><p>Copy Distribution: 1st copy: Customer　2nd copy: Store　3rd copy: Finance</p>`);
  w.document.close();
  w.print();
}

$('date').value = new Date().toISOString().slice(0, 10);
loadCompany();
render();
addLine();
