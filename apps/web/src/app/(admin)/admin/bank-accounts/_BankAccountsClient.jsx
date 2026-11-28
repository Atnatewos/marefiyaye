// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Bank Accounts Client (Raw HTML Test Build)
//  * Path: apps/web/src/app/(admin)/admin/bank-accounts/_BankAccountsClient.jsx
//  *
//  * Purpose:
//  *   Bulletproof CRUD for bank accounts. Uses RAW HTML <input>, <button>,
//  *   and a plain overlay div instead of any custom UI primitive. This is
//  *   a deliberate test to isolate whether the "input loses focus" bug is
//  *   caused by a higher-level component (Button/Input/Modal) or by React
//  *   itself.
//  *
//  *   If this version does NOT lose focus, the bug is in one of our
//  *   primitives. If it STILL loses focus, the bug is environmental
//  *   (extension, browser, React version, hydration mismatch).
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { useState } from 'react';
// import { useI18n } from '@/hooks/useI18n.js';
// import { useToast } from '@/hooks/useToast.js';
// import api from '@/lib/api.js';

// const BLANK_FORM = {
//   name: '',
//   provider: '',
//   account_name: '',
//   account_number: '',
//   instructions: '',
//   is_active: true,
//   display_order: 0,
// };

// export default function BankAccountsClient({ initialAccounts }) {
//   const { t } = useI18n();
//   const toast = useToast();

//   const [accounts, setAccounts] = useState(initialAccounts);
//   const [editing, setEditing] = useState(null);
//   const [form, setForm] = useState(BLANK_FORM);
//   const [busy, setBusy] = useState(false);

//   const updateField = (key, value) => {
//     setForm((f) => ({ ...f, [key]: value }));
//   };

//   const openCreate = () => {
//     setForm(BLANK_FORM);
//     setEditing('new');
//   };

//   const openEdit = (account) => {
//     setForm({
//       name: account.name || '',
//       provider: account.provider || '',
//       account_name: account.account_name || '',
//       account_number: account.account_number || '',
//       instructions: account.instructions || '',
//       is_active: account.is_active ?? true,
//       display_order: account.display_order ?? 0,
//     });
//     setEditing(account.id);
//   };

//   const closeModal = () => {
//     setEditing(null);
//     setForm(BLANK_FORM);
//   };

//   const handleSave = async () => {
//     setBusy(true);
//     try {
//       if (editing === 'new') {
//         const { data } = await api.post('/admin/bank-accounts', form);
//         setAccounts((prev) => [...prev, data.account]);
//       } else {
//         const { data } = await api.patch(`/admin/bank-accounts/${editing}`, form);
//         setAccounts((prev) => prev.map((a) => (a.id === editing ? data.account : a)));
//       }
//       toast.success(t('admin.toast.saved'));
//       closeModal();
//     } catch (err) {
//       toast.error(err.message || 'errors.generic');
//     } finally {
//       setBusy(false);
//     }
//   };

//   const handleDelete = async (account) => {
//     if (!window.confirm(`Delete "${account.name}"?`)) return;
//     try {
//       await api.delete(`/admin/bank-accounts/${account.id}`);
//       setAccounts((prev) => prev.filter((a) => a.id !== account.id));
//       toast.success(t('admin.toast.deleted'));
//     } catch (err) {
//       toast.error(err.message || 'errors.generic');
//     }
//   };

//   return (
//     <div className="p-6 max-w-4xl mx-auto">
//       <div className="flex items-center justify-between mb-6">
//         <div>
//           <h1 className="text-2xl font-extrabold">Bank accounts</h1>
//           <p className="text-sm text-gray-500 mt-1">
//             Shown to guests during manual payment.
//           </p>
//         </div>
//         <button
//           type="button"
//           onClick={openCreate}
//           className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-sm font-bold rounded-md"
//         >
//           + Add account
//         </button>
//       </div>

//       <div className="space-y-2">
//         {accounts.map((account) => (
//           <div
//             key={account.id}
//             className="flex items-center justify-between gap-3 p-3 border border-gray-200 rounded-lg"
//           >
//             <div>
//               <p className="font-bold">{account.name}</p>
//               <p className="text-xs font-mono text-gray-500">{account.account_number}</p>
//             </div>
//             <div className="flex gap-2">
//               <button
//                 type="button"
//                 onClick={() => openEdit(account)}
//                 className="px-3 py-1.5 border border-gray-300 rounded-md text-xs font-bold"
//               >
//                 Edit
//               </button>
//               <button
//                 type="button"
//                 onClick={() => handleDelete(account)}
//                 className="px-3 py-1.5 border border-gray-300 rounded-md text-xs font-bold"
//               >
//                 Delete
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* Overlay modal — plain HTML, no portal, no portalable component */}
//       {editing !== null && (
//         <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
//           <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
//             <div className="flex items-center justify-between mb-4">
//               <h2 className="text-lg font-bold">
//                 {editing === 'new' ? 'Add bank account' : 'Edit bank account'}
//               </h2>
//               <button
//                 type="button"
//                 onClick={closeModal}
//                 className="text-gray-500 hover:text-gray-800"
//                 aria-label="Close"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="space-y-3">
//               <div>
//                 <label className="block text-sm font-bold mb-1">Name *</label>
//                 <input
//                   type="text"
//                   value={form.name}
//                   onChange={(e) => updateField('name', e.target.value)}
//                   placeholder="Commercial Bank of Ethiopia"
//                   className="w-full h-10 px-3 border border-gray-300 rounded-md text-sm"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-bold mb-1">Provider *</label>
//                 <input
//                   type="text"
//                   value={form.provider}
//                   onChange={(e) => updateField('provider', e.target.value)}
//                   placeholder="cbe"
//                   className="w-full h-10 px-3 border border-gray-300 rounded-md text-sm"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-bold mb-1">Account holder *</label>
//                 <input
//                   type="text"
//                   value={form.account_name}
//                   onChange={(e) => updateField('account_name', e.target.value)}
//                   placeholder="MAREFIYAYE PLC"
//                   className="w-full h-10 px-3 border border-gray-300 rounded-md text-sm"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-bold mb-1">Account number *</label>
//                 <input
//                   type="text"
//                   value={form.account_number}
//                   onChange={(e) => updateField('account_number', e.target.value)}
//                   placeholder="1000482938412"
//                   className="w-full h-10 px-3 border border-gray-300 rounded-md text-sm"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-bold mb-1">Instructions</label>
//                 <input
//                   type="text"
//                   value={form.instructions}
//                   onChange={(e) => updateField('instructions', e.target.value)}
//                   placeholder="Transfer the exact total and upload the receipt screenshot."
//                   className="w-full h-10 px-3 border border-gray-300 rounded-md text-sm"
//                 />
//               </div>

//               <div className="flex justify-end gap-2 pt-3">
//                 <button
//                   type="button"
//                   onClick={closeModal}
//                   className="px-4 py-2 border border-gray-300 rounded-md text-sm font-bold"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleSave}
//                   disabled={busy}
//                   className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-sm font-bold rounded-md disabled:opacity-50"
//                 >
//                   {busy ? 'Saving…' : 'Save'}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Bank Accounts Client
 * Path: apps/web/src/app/(admin)/admin/bank-accounts/_BankAccountsClient.jsx
 *
 * Purpose:
 *   Admin CRUD for bank accounts. Everything is DB-driven. All mutations
 *   write to audit_logs server-side. Uses flat i18n keys (admin.bankAccounts.*).
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, X, Landmark } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import api from '@/lib/api.js';

const BLANK_FORM = {
  name: '',
  provider: '',
  account_name: '',
  account_number: '',
  instructions: '',
  is_active: true,
  display_order: 0,
};

export default function BankAccountsClient({ initialAccounts }) {
  const { t } = useI18n();
  const toast = useToast();

  const [accounts, setAccounts] = useState(initialAccounts || []);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK_FORM);
  const [busy, setBusy] = useState(false);

  const updateField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const openCreate = () => {
    setForm(BLANK_FORM);
    setEditing('new');
  };

  const openEdit = (account) => {
    setForm({
      name: account.name || '',
      provider: account.provider || '',
      account_name: account.account_name || '',
      account_number: account.account_number || '',
      instructions: account.instructions || '',
      is_active: account.is_active ?? true,
      display_order: account.display_order ?? 0,
    });
    setEditing(account.id);
  };

  const closeModal = () => {
    setEditing(null);
    setForm(BLANK_FORM);
  };

  const handleSave = async () => {
    setBusy(true);
    try {
      if (editing === 'new') {
        const { data } = await api.post('/admin/bank-accounts', form);
        setAccounts((prev) => [...prev, data.account]);
      } else {
        const { data } = await api.patch(`/admin/bank-accounts/${editing}`, form);
        setAccounts((prev) => prev.map((a) => (a.id === editing ? data.account : a)));
      }
      toast.success(t('admin.toast.saved'));
      closeModal();
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (account) => {
    if (!window.confirm(`Delete "${account.name}"?`)) return;
    try {
      await api.delete(`/admin/bank-accounts/${account.id}`);
      setAccounts((prev) => prev.filter((a) => a.id !== account.id));
      toast.success(t('admin.toast.deleted'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-fg">
            {t('admin.bankAccounts.title')}
          </h1>
          <p className="text-sm text-muted mt-1">
            {t('admin.bankAccounts.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t('admin.bankAccounts.add')}
        </button>
      </div>

      {/* List */}
      <div className="space-y-2">
        {accounts.length === 0 && (
          <div className="text-center py-16 border border-border rounded-lg bg-bg">
            <Landmark className="w-10 h-10 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
            <p className="text-sm text-muted">No bank accounts yet.</p>
          </div>
        )}

        {accounts.map((account) => (
          <div
            key={account.id}
            className="flex items-center justify-between gap-3 p-3 border border-border rounded-lg bg-bg hover:border-neutral-300 dark:hover:border-neutral-600 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-md bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold text-xs shrink-0">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-bold text-fg truncate">{account.name}</p>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      account.is_active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                        : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                    }`}
                  >
                    {account.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs font-mono text-muted truncate">
                  {account.account_number} · {account.account_name}
                </p>
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(account)}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-md text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <Pencil className="w-3.5 h-3.5" />
                {t('admin.bankAccounts.edit')}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(account)}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-md text-xs font-bold hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 hover:border-red-300"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('admin.bankAccounts.delete')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-bg border border-border rounded-lg shadow-modal w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-fg">
                {editing === 'new'
                  ? t('admin.bankAccounts.add')
                  : t('admin.bankAccounts.edit')}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <InputField
                label={t('admin.bankAccounts.field.name')}
                value={form.name}
                onChange={(v) => updateField('name', v)}
                placeholder="Commercial Bank of Ethiopia"
                required
              />
              <InputField
                label={t('admin.bankAccounts.field.provider')}
                value={form.provider}
                onChange={(v) => updateField('provider', v)}
                placeholder="cbe / telebirr / cbe_birr"
                required
              />
              <InputField
                label={t('admin.bankAccounts.field.accountName')}
                value={form.account_name}
                onChange={(v) => updateField('account_name', v)}
                placeholder="MAREFIYAYE PLC"
                required
              />
              <InputField
                label={t('admin.bankAccounts.field.accountNumber')}
                value={form.account_number}
                onChange={(v) => updateField('account_number', v)}
                placeholder="1000482938412"
                required
              />
              <InputField
                label={t('admin.bankAccounts.field.instructions')}
                value={form.instructions}
                onChange={(v) => updateField('instructions', v)}
                placeholder="Transfer the exact total and upload the receipt."
              />
              <label className="flex items-center gap-2 text-sm font-semibold text-fg cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => updateField('is_active', e.target.checked)}
                  className="w-4 h-4"
                />
                {t('admin.bankAccounts.field.isActive')}
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-border rounded-md text-sm font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  {t('admin.action.cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={busy}
                  className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-md disabled:opacity-50"
                >
                  {busy ? 'Saving…' : t('admin.action.confirm')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Focus-safe text field. Uses raw <input> to avoid remounting on keystrokes.
 */
function InputField({ label, value, onChange, placeholder, required }) {
  return (
    <div>
      <label className="block text-sm font-bold text-fg mb-1">
        {label} {required && '*'}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
      />
    </div>
  );
}