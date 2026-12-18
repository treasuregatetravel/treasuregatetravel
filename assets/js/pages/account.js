import { initPage } from './common-page.js';
import { showToast } from '../modules/toast.js';
import {
  getCurrentUser,
  signInCustomer,
  signUpCustomer,
  signOutUser,
  sendPasswordReset,
  fetchMyProfile,
  updateMyProfile,
  fetchMyTravelRequests
} from '../modules/auth.js';

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function setActiveTab(tab) {
  const forms = {
    login: document.getElementById('loginForm'),
    register: document.getElementById('registerForm'),
    reset: document.getElementById('resetForm')
  };
  const buttons = {
    login: document.getElementById('tabLogin'),
    register: document.getElementById('tabRegister'),
    reset: document.getElementById('tabReset')
  };

  Object.entries(forms).forEach(([key, el]) => {
    if (el) el.style.display = key === tab ? 'grid' : 'none';
  });
  Object.entries(buttons).forEach(([key, el]) => {
    if (el) el.className = key === tab ? 'btn btn-primary' : 'btn btn-outline';
  });
}

function populateRegistrationCountries() {
  const countryNames = [...new Set(
    Array.from(document.getElementById('regCountryCode').options, (option) =>
      option.textContent.replace(/\s+\(\+\d+\)$/, '')
    )
  )];

  ['regCountryOfResidence', 'regNationality'].forEach((id) => {
    const select = document.getElementById(id);
    countryNames.forEach((countryName) => {
      const option = document.createElement('option');
      option.value = countryName;
      option.textContent = countryName;
      select.append(option);
    });
  });
}

async function renderAuthenticatedDashboard(user) {
  document.getElementById('authCard').style.display = 'none';
  const dashboard = document.getElementById('accountDashboard');
  dashboard.style.display = 'block';

  const profile = await fetchMyProfile(user.id);
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profileNameInput').value = profile?.full_name || user.user_metadata?.full_name || '';
  document.getElementById('profilePhoneInput').value = profile?.phone || user.user_metadata?.phone || '';

  const tbody = document.getElementById('myRequestsBody');
  try {
    const requests = await fetchMyTravelRequests(user.id);
    if (!requests.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 1.5rem; color: var(--color-text-muted);">No travel requests yet.</td></tr>`;
    } else {
      tbody.innerHTML = requests.map((req) => `
        <tr>
          <td style="padding: 0.75rem; font-weight: 600;">${escapeHtml(req.reference_code)}</td>
          <td style="padding: 0.75rem;">${escapeHtml(req.destination_text || req.request_type)}</td>
          <td style="padding: 0.75rem;">${escapeHtml(req.departure_date || 'Flexible')}</td>
          <td style="padding: 0.75rem;">
            <span style="background: var(--color-turquoise-100); color: var(--color-navy-900); padding: 0.25rem 0.65rem; border-radius: 999px; font-size: 0.82rem; font-weight: 600;">
              ${escapeHtml(req.status)}
            </span>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4" style="color: var(--color-danger); padding: 1rem;">Could not load requests.</td></tr>`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  populateRegistrationCountries();
  await initPage('');

  document.getElementById('tabLogin')?.addEventListener('click', () => setActiveTab('login'));
  document.getElementById('tabRegister')?.addEventListener('click', () => setActiveTab('register'));
  document.getElementById('tabReset')?.addEventListener('click', () => setActiveTab('reset'));

  const passwordVisibilityToggle = document.getElementById('showRegistrationPasswords');
  passwordVisibilityToggle?.addEventListener('change', () => {
    const type = passwordVisibilityToggle.checked ? 'text' : 'password';
    document.getElementById('regPassword').type = type;
    document.getElementById('regConfirmPassword').type = type;
  });

  const user = await getCurrentUser();
  if (user) {
    await renderAuthenticatedDashboard(user);
  }

  document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const { user: signedInUser } = await signInCustomer(email, password);
      showToast('Signed in successfully!', 'success');
      await renderAuthenticatedDashboard(signedInUser);
    } catch (err) {
      showToast(err.message || 'Login failed.', 'error');
    }
  });

  document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const fullName = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const countryCode = document.getElementById('regCountryCode').value.trim();
      const phoneInput = document.getElementById('regPhone').value.trim();
      const countryOfResidence = document.getElementById('regCountryOfResidence').value;
      const nationality = document.getElementById('regNationality').value;
      const localPhone = phoneInput.replace(/\D/g, '').replace(/^0+/, '');
      if (phoneInput && !localPhone) {
        showToast('Enter a valid mobile number.', 'error');
        return;
      }
      if (localPhone && !/^\+[1-9]\d{0,2}$/.test(countryCode)) {
        showToast('Enter a valid country code, such as +971.', 'error');
        return;
      }
      const phone = localPhone ? `${countryCode}${localPhone}` : '';
      const password = document.getElementById('regPassword').value;
      const confirmPassword = document.getElementById('regConfirmPassword').value;
      if (password.length < 8) {
        showToast('Password must be at least 8 characters.', 'error');
        return;
      }
      if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
      }
      await signUpCustomer({ fullName, email, phone, countryOfResidence, nationality, password });
      showToast('Account created! Please check your email to confirm (if enabled) or log in.', 'success', 5000);
      setActiveTab('login');
    } catch (err) {
      showToast(err.message || 'Registration failed.', 'error');
    }
  });

  document.getElementById('resetForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const email = document.getElementById('resetEmail').value.trim();
      await sendPasswordReset(email);
      showToast('Password reset link sent to your email.', 'success');
      setActiveTab('login');
    } catch (err) {
      showToast(err.message || 'Could not send reset link.', 'error');
    }
  });

  document.getElementById('profileUpdateForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const current = await getCurrentUser();
      if (!current) return;
      await updateMyProfile(current.id, {
        full_name: document.getElementById('profileNameInput').value.trim(),
        phone: document.getElementById('profilePhoneInput').value.trim()
      });
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    }
  });

  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await signOutUser();
    showToast('Signed out.', 'info');
    window.location.reload();
  });
});