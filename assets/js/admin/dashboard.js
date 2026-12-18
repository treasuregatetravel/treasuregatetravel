import { initI18n } from '../i18n.js';
import { showToast } from '../modules/toast.js';
import { getSupabaseClient } from '../modules/supabase-client.js';
import { getCurrentUser, signInCustomer, signOutUser, checkIsAdmin } from '../modules/auth.js';
import { uploadImageToBucket } from './storage.js';

const REQUEST_STATUSES = [
  'New Request',
  'Under Review',
  'Quotation Sent',
  'Customer Approved',
  'Confirmed',
  'Completed',
  'Cancelled'
];

let cachedRequests = [];

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function switchSection(sectionId) {
  document.querySelectorAll('[data-admin-section]').forEach((sec) => {
    sec.style.display = sec.getAttribute('data-admin-section') === sectionId ? 'block' : 'none';
  });
  document.querySelectorAll('.admin-nav-btn[data-section]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-section') === sectionId);
  });
}

async function loadOverviewStats(supabase) {
  const { data: requests } = await supabase
    .from('travel_requests')
    .select('id, reference_code, customer_name, customer_email, destination_text, departure_date, status, internal_notes, created_at')
    .order('created_at', { ascending: false });

  const { count: customerCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  cachedRequests = requests || [];

  const total = cachedRequests.length;
  const newCount = cachedRequests.filter((r) => r.status === 'New Request').length;
  const pendingCount = cachedRequests.filter((r) => ['Under Review', 'Quotation Sent', 'Customer Approved'].includes(r.status)).length;
  const confirmedCount = cachedRequests.filter((r) => r.status === 'Confirmed').length;

  document.getElementById('kpiTotalEnquiries').textContent = String(total);
  document.getElementById('kpiNewRequests').textContent = String(newCount);
  document.getElementById('kpiPendingRequests').textContent = String(pendingCount);
  document.getElementById('kpiConfirmedRequests').textContent = String(confirmedCount);
  document.getElementById('kpiTotalCustomers').textContent = String(customerCount || 0);

  renderBookingsTable(supabase);
}

function renderBookingsTable(supabase) {
  const tbody = document.getElementById('adminBookingsBody');
  if (!tbody) return;

  if (!cachedRequests.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:1.5rem;">No travel requests found.</td></tr>`;
    return;
  }

  tbody.innerHTML = cachedRequests.map((req) => `
    <tr>
      <td><strong>${escapeHtml(req.reference_code)}</strong></td>
      <td>${escapeHtml(req.customer_name)}<br><small style="color:var(--color-text-muted);">${escapeHtml(req.customer_email)}</small></td>
      <td>${escapeHtml(req.destination_text || '—')}<br><small>${escapeHtml(req.departure_date || 'Flexible')}</small></td>
      <td>
        <select class="form-control status-select" data-id="${req.id}" style="padding:0.35rem 0.5rem;">
          ${REQUEST_STATUSES.map((st) => `<option value="${st}" ${req.status === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
      </td>
      <td>
        <input type="text" class="form-control note-input" data-id="${req.id}" value="${escapeHtml(req.internal_notes || '')}" placeholder="Internal note..." style="padding:0.35rem 0.5rem;" />
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.status-select').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.getAttribute('data-id');
      const { error } = await supabase.from('travel_requests').update({ status: sel.value }).eq('id', id);
      if (error) return showToast(error.message, 'error');
      showToast(`Status updated to "${sel.value}"`, 'success');
      await loadOverviewStats(supabase);
    });
  });

  tbody.querySelectorAll('.note-input').forEach((inp) => {
    inp.addEventListener('change', async () => {
      const id = inp.getAttribute('data-id');
      const { error } = await supabase.from('travel_requests').update({ internal_notes: inp.value }).eq('id', id);
      if (error) return showToast(error.message, 'error');
      showToast('Internal note saved.', 'success');
    });
  });
}

function exportRequestsCsv() {
  if (!cachedRequests.length) return showToast('No requests to export.', 'info');
  const headers = ['Reference', 'Customer', 'Email', 'Destination', 'Departure', 'Status', 'Internal Notes'];
  const rows = cachedRequests.map((r) => [
    r.reference_code, r.customer_name, r.customer_email, r.destination_text || '', r.departure_date || '', r.status, r.internal_notes || ''
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `treasuregatetravel-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function loadPackagesAdmin(supabase) {
  const tbody = document.getElementById('adminPackagesBody');
  const { data } = await supabase.from('packages').select('id, title_en, category, duration_days, price_usd, is_published').order('created_at', { ascending: false });
  if (!tbody) return;
  tbody.innerHTML = (data || []).map((p) => `
    <tr>
      <td><strong>${escapeHtml(p.title_en)}</strong></td>
      <td>${escapeHtml(p.category)}</td>
      <td>${p.duration_days} Days</td>
      <td>$${Number(p.price_usd).toLocaleString()}</td>
      <td>${p.is_published ? 'Published' : 'Draft'}</td>
      <td><button type="button" class="btn btn-outline del-pkg-btn" data-id="${p.id}" style="padding:0.3rem 0.65rem;">Delete</button></td>
    </tr>
  `).join('') || `<tr><td colspan="6" style="text-align:center;">No packages in database yet.</td></tr>`;

  tbody.querySelectorAll('.del-pkg-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      const { error } = await supabase.from('packages').delete().eq('id', id);
      if (error) return showToast(error.message, 'error');
      showToast('Package deleted.', 'success');
      await loadPackagesAdmin(supabase);
    });
  });
}

async function loadSettingsAdmin(supabase) {
  const { data } = await supabase.from('website_settings').select('*').eq('id', 1).single();
  if (!data) return;
  document.getElementById('setCompanyName').value = data.company_name || '';
  document.getElementById('setEmail').value = data.contact_email || '';
  document.getElementById('setPhone').value = data.contact_phone || '';
  document.getElementById('setWhatsapp').value = data.whatsapp_number || '';
  document.getElementById('setCurrency').value = data.currency_code || 'USD';
}

async function initAdminPanel(supabase) {
  document.getElementById('adminLoginGate').style.display = 'none';
  document.getElementById('adminShell').style.display = 'grid';

  document.querySelectorAll('.admin-nav-btn[data-section]').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.getAttribute('data-section')));
  });

  document.getElementById('exportCsvBtn')?.addEventListener('click', exportRequestsCsv);

  document.getElementById('addPackageForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const title = document.getElementById('pkgTitle').value.trim();
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const fileInput = document.getElementById('pkgImageFile');
      let imageUrl = null;
      if (fileInput.files?.[0]) {
        imageUrl = await uploadImageToBucket('packages', fileInput.files[0]);
      }

      const { data: createdPkg, error } = await supabase
        .from('packages')
        .insert({
          slug: `${slug}-${Date.now().toString().slice(-4)}`,
          title_en: title,
          category: document.getElementById('pkgCat').value,
          duration_days: Number(document.getElementById('pkgDays').value) || 5,
          duration_nights: Math.max(1, (Number(document.getElementById('pkgDays').value) || 5) - 1),
          price_usd: Number(document.getElementById('pkgPrice').value) || 999,
          summary_en: document.getElementById('pkgSummary').value.trim(),
          is_published: true
        })
        .select('id')
        .single();

      if (error) throw error;
      if (imageUrl && createdPkg?.id) {
        await supabase.from('package_images').insert({ package_id: createdPkg.id, image_url: imageUrl, alt_text: title });
      }

      showToast('Package created successfully!', 'success');
      e.target.reset();
      await loadPackagesAdmin(supabase);
    } catch (err) {
      showToast(err.message || 'Could not create package.', 'error');
    }
  });

  document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { error } = await supabase
      .from('website_settings')
      .update({
        company_name: document.getElementById('setCompanyName').value.trim(),
        contact_email: document.getElementById('setEmail').value.trim(),
        contact_phone: document.getElementById('setPhone').value.trim(),
        whatsapp_number: document.getElementById('setWhatsapp').value.trim(),
        currency_code: document.getElementById('setCurrency').value
      })
      .eq('id', 1);

    if (error) return showToast(error.message, 'error');
    showToast('Website settings saved to Supabase!', 'success');
  });

  document.getElementById('adminLogoutBtn')?.addEventListener('click', async () => {
    await signOutUser();
    window.location.reload();
  });

  await loadOverviewStats(supabase);
  await loadPackagesAdmin(supabase);
  await loadSettingsAdmin(supabase);
}

document.addEventListener('DOMContentLoaded', async () => {
  await initI18n();
  const supabase = await getSupabaseClient();

  const loginForm = document.getElementById('adminLoginForm');
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const email = document.getElementById('adminEmail').value.trim();
      const password = document.getElementById('adminPassword').value;
      const { user } = await signInCustomer(email, password);
      const isAdmin = await checkIsAdmin(user.id);
      if (!isAdmin) {
        await signOutUser();
        return showToast('Access denied: this account does not have administrator privileges.', 'error', 4500);
      }
      showToast('Admin authenticated.', 'success');
      await initAdminPanel(supabase);
    } catch (err) {
      showToast(err.message || 'Admin login failed.', 'error');
    }
  });

  if (!supabase) return;

  const user = await getCurrentUser();
  if (user) {
    const isAdmin = await checkIsAdmin(user.id);
    if (isAdmin) {
      await initAdminPanel(supabase);
    }
  }
});