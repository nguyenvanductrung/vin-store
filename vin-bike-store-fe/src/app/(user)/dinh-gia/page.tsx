"use client";

import { Camera, CheckCircle2, LoaderCircle, ShieldCheck, X } from '@/components/icons';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { getApiUrl } from '@/lib/api';
import { useStoreConfig } from '@/providers/StoreConfigProvider';
import { trackClarityEvent } from '@/lib/clarity';
import { Select } from '@/components/ui/select';

const initialForm = { brand_model: '', year: '', odo_range: '0-5000', condition: 'Rất tốt (Không trầy xước)', phone: '', note: '' };
type DocumentType = 'registration' | 'factory_release' | 'none';
const documentOptions: Array<{ value: DocumentType; label: string }> = [
  { value: 'registration', label: 'Có cà vẹt xe' },
  { value: 'factory_release', label: 'Có phiếu xuất xưởng (chưa ra biển)' },
  { value: 'none', label: 'Không có giấy tờ' },
];
const odoOptions = [
  { value: '0-5000', label: 'Dưới 5.000 km' },
  { value: '5000-15000', label: '5.000 – 15.000 km' },
  { value: '15000-30000', label: '15.000 – 30.000 km' },
  { value: '30000+', label: 'Trên 30.000 km' },
];
const conditionOptions = ['Rất tốt (Không trầy xước)', 'Khá tốt (Trầy xước nhẹ)', 'Cũ (Cần bảo dưỡng)'].map((label) => ({ value: label, label }));
type FieldName = 'brand_model' | 'year' | 'document_type' | 'phone' | 'images';
type FormErrors = Partial<Record<FieldName, string>>;

function uploadImages(files: File[], onProgress: (value: number) => void) {
  return new Promise<string[]>((resolve, reject) => {
    const data = new FormData();
    files.forEach((file) => data.append('files', file));
    const request = new XMLHttpRequest();
    request.open('POST', `${getApiUrl()}/valuations/images`);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    };
    request.onerror = () => reject(new Error('Kết nối bị gián đoạn khi tải ảnh. Vui lòng thử lại.'));
    request.onabort = () => reject(new Error('Đã hủy tải ảnh. Vui lòng thử lại.'));
    request.onload = () => {
      let payload: { urls?: unknown; message?: string } = {};
      try { payload = JSON.parse(request.responseText) as typeof payload; } catch { /* handled below */ }
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(payload.message || 'Không thể tải ảnh lên. Vui lòng thử lại sau.'));
        return;
      }
      if (!Array.isArray(payload.urls) || payload.urls.length !== files.length || payload.urls.some((url) => typeof url !== 'string')) {
        reject(new Error('Máy chủ chưa xác nhận đủ ảnh. Vui lòng thử lại.'));
        return;
      }
      onProgress(100);
      resolve(payload.urls as string[]);
    };
    request.send(data);
  });
}

export default function DinhGiaPage() {
  const shop = useStoreConfig();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hasStartedRef = useRef(false);
  const invalidEventTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const objectUrlsRef = useRef(new Set<string>());
  const uploadedFilesRef = useRef<File[]>([]);
  const uploadedUrlsRef = useRef<string[]>([]);
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<Array<{ file: File; url: string }>>([]);
  const [documentType, setDocumentType] = useState<DocumentType>('registration');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => () => {
    if (invalidEventTimerRef.current) clearTimeout(invalidEventTimerRef.current);
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current.clear();
  }, []);

  const updateField = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice(null);
  };

  const selectFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (!selected.length) return;
    const accepted: File[] = [];
    const rejected: string[] = [];
    selected.forEach((file) => {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) rejected.push(`${file.name}: chỉ nhận JPG, PNG hoặc WEBP.`);
      else if (file.size > 5 * 1024 * 1024) rejected.push(`${file.name}: dung lượng vượt quá 5MB.`);
      else accepted.push(file);
    });
    const remaining = Math.max(0, 5 - files.length);
    const add = accepted.slice(0, remaining);
    if (accepted.length > remaining) rejected.push('Mỗi yêu cầu chỉ gửi tối đa 5 ảnh.');
    if (add.length) {
      setFiles((current) => [...current, ...add]);
      const addedPreviews = add.map((file) => {
        const url = URL.createObjectURL(file);
        objectUrlsRef.current.add(url);
        return { file, url };
      });
      setPreviews((current) => [...current, ...addedPreviews]);
      uploadedFilesRef.current = [];
      uploadedUrlsRef.current = [];
      setErrors((current) => ({ ...current, images: undefined }));
    }
    if (rejected.length) {
      setErrors((current) => ({ ...current, images: rejected.join(' ') }));
      trackClarityEvent('valuation_validation_error');
    }
    setNotice(null);
  };

  const removeFile = (index: number) => {
    const preview = previews[index];
    if (preview) {
      URL.revokeObjectURL(preview.url);
      objectUrlsRef.current.delete(preview.url);
    }
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
    setPreviews((current) => current.filter((_, fileIndex) => fileIndex !== index));
    uploadedFilesRef.current = [];
    uploadedUrlsRef.current = [];
    setErrors((current) => ({ ...current, images: undefined }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!/^VinFast\s+.+$/i.test(form.brand_model.trim())) next.brand_model = 'Cửa hàng hiện nhận định giá xe VinFast. Vui lòng nhập tên dòng xe.';
    const year = Number(form.year);
    if (!form.year.trim() || !Number.isInteger(year) || year < 2010 || year > new Date().getFullYear()) next.year = `Nhập năm từ 2010 đến ${new Date().getFullYear()}.`;
    if (documentType === 'none') next.document_type = 'Xe cần có cà vẹt hoặc phiếu xuất xưởng để được xem xét thu mua.';
    if (!/^[0-9+().\s-]{8,20}$/.test(form.phone.trim()) || !/\d/.test(form.phone)) next.phone = 'Nhập số điện thoại hợp lệ để cửa hàng có thể liên hệ.';
    if (!files.length) next.images = 'Thêm ít nhất một ảnh thực tế của xe.';
    return next;
  };

  const focusError = (field: FieldName) => {
    const target = formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
    target?.focus();
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    const firstError = (['brand_model', 'year', 'document_type', 'phone', 'images'] as FieldName[]).find((field) => nextErrors[field]);
    if (firstError) {
      trackClarityEvent('valuation_validation_error');
      setNotice({ type: 'error', text: 'Vui lòng kiểm tra các trường đang được đánh dấu.' });
      focusError(firstError);
      return;
    }

    setSubmitting(true);
    setProgress(files.length ? 0 : null);
    setNotice(null);
    trackClarityEvent('valuation_submit_attempt');
    let failedAt: 'upload' | 'submit' = 'upload';
    try {
      let urls = uploadedFilesRef.current.length === files.length && uploadedFilesRef.current.every((file, index) => file === files[index])
        ? uploadedUrlsRef.current
        : [];
      if (!urls.length) {
        urls = await uploadImages(files, setProgress);
        uploadedFilesRef.current = [...files];
        uploadedUrlsRef.current = urls;
      }
      failedAt = 'submit';
      setProgress(null);
      const response = await fetch(`${getApiUrl()}/valuations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, document_type: documentType, year: Number(form.year), images: urls }),
      });
      if (!response.ok) {
        let message = 'Thông tin chưa được tiếp nhận. Vui lòng kiểm tra và thử lại.';
        try {
          const payload = await response.json() as { message?: string | string[] };
          if (typeof payload.message === 'string') message = payload.message;
          else if (Array.isArray(payload.message)) message = payload.message.join(' ');
        } catch { /* keep the helpful fallback */ }
        throw new Error(message);
      }
      trackClarityEvent('valuation_submit_success');
      uploadedFilesRef.current = [];
      uploadedUrlsRef.current = [];
      setForm(initialForm);
      setFiles([]);
      previews.forEach(({ url }) => {
        URL.revokeObjectURL(url);
        objectUrlsRef.current.delete(url);
      });
      setPreviews([]);
      setDocumentType('registration');
      setErrors({});
      hasStartedRef.current = false;
      setNotice({ type: 'success', text: 'Yêu cầu đã được tiếp nhận. Cửa hàng sẽ liên hệ để xác nhận thông tin xe.' });
    } catch (error) {
      trackClarityEvent(failedAt === 'upload' ? 'valuation_upload_error' : 'valuation_submit_error');
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Không thể gửi yêu cầu lúc này. Vui lòng thử lại.' });
    } finally {
      setProgress(null);
      setSubmitting(false);
    }
  };

  const inputClass = (invalid: boolean) => `mt-2.5 w-full rounded-xl border bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-vf-blue focus:ring-4 focus:ring-blue-100 ${invalid ? 'border-red-400' : 'border-slate-200 hover:border-slate-300'}`;

  return <main className="min-h-screen bg-slate-50 pb-16">
    <section className="relative overflow-hidden bg-[#0b1d36] py-12 text-white sm:py-16">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_15%,rgba(37,99,235,0.45),transparent_40%),linear-gradient(115deg,#0b1d36_25%,#173a66_100%)]" />
      <div aria-hidden="true" className="absolute -right-20 -top-28 size-80 rounded-full border border-white/10 sm:size-[28rem]" />
      <div className="site-container relative">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.18em] text-blue-200 md:text-left">Tư vấn trực tiếp từ cửa hàng</p>
        <h1 className="mt-3 text-center text-3xl font-extrabold tracking-tight sm:text-4xl md:text-left md:text-5xl">Thu cũ, đổi xe phù hợp</h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-blue-100 md:mx-0 md:text-left md:text-base">Gửi thông tin và ảnh thực tế để Xe Điện Phương Anh trao đổi về tình trạng xe, giấy tờ và phương án thu cũ đổi mới.</p>
      </div>
    </section>

    <div className="site-container grid gap-6 py-8 sm:py-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)] lg:gap-8">
      <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8" aria-labelledby="valuation-form-title">
        <div className="mb-6 sm:mb-8"><p className="text-xs font-extrabold uppercase tracking-[0.15em] text-vf-blue">Bước 1 · Thông tin cơ bản</p><h2 id="valuation-form-title" className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">Thông tin xe của bạn</h2><p className="mt-2 text-sm text-slate-600">Các mục có dấu <span className="font-extrabold text-red-600">*</span> là bắt buộc.</p></div>
        {notice && <div role={notice.type === 'error' ? 'alert' : 'status'} aria-live={notice.type === 'error' ? 'assertive' : 'polite'} className={`mb-6 rounded-xl border px-4 py-3 text-sm font-semibold ${notice.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>{notice.text}</div>}
        <form ref={formRef} noValidate data-clarity-mask="true" onSubmit={submit} className="space-y-6" onFocusCapture={() => { if (!hasStartedRef.current) { hasStartedRef.current = true; trackClarityEvent('valuation_start'); } }} onInvalidCapture={() => { if (!invalidEventTimerRef.current) { trackClarityEvent('valuation_validation_error'); invalidEventTimerRef.current = setTimeout(() => { invalidEventTimerRef.current = null; }, 1000); } }}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-extrabold text-slate-800" htmlFor="valuation-model">Dòng xe <span className="text-red-600">*</span>
              <input id="valuation-model" data-field="brand_model" value={form.brand_model} onChange={(event) => updateField('brand_model', event.target.value)} placeholder="VD: VinFast Evo200, Feliz S" aria-invalid={Boolean(errors.brand_model)} aria-describedby={errors.brand_model ? 'valuation-model-error' : undefined} className={inputClass(Boolean(errors.brand_model))} />
              {errors.brand_model && <span id="valuation-model-error" className="mt-1.5 block text-xs font-semibold text-red-700">{errors.brand_model}</span>}
            </label>
            <label className="block text-sm font-extrabold text-slate-800" htmlFor="valuation-year">Năm mua <span className="text-red-600">*</span>
              <input id="valuation-year" data-field="year" inputMode="numeric" value={form.year} onChange={(event) => updateField('year', event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="VD: 2022" aria-invalid={Boolean(errors.year)} aria-describedby={errors.year ? 'valuation-year-error' : undefined} className={inputClass(Boolean(errors.year))} />
              {errors.year && <span id="valuation-year-error" className="mt-1.5 block text-xs font-semibold text-red-700">{errors.year}</span>}
            </label>
          </div>

          <div className="text-sm font-extrabold text-slate-800">
            <label htmlFor="valuation-documents">Giấy tờ xe <span className="text-red-600">*</span></label>
            <Select<DocumentType> id="valuation-documents" data-field="document_type" size="lg" className="mt-2.5" value={documentType} onChange={(selected) => { setDocumentType(selected); setErrors((current) => ({ ...current, document_type: selected === 'none' ? 'Xe cần có cà vẹt hoặc phiếu xuất xưởng để được xem xét thu mua.' : undefined })); }} error={Boolean(errors.document_type)} aria-describedby={errors.document_type ? 'valuation-document-error' : 'valuation-document-help'} options={documentOptions} />
            <span id="valuation-document-help" className="mt-1.5 block text-xs font-medium leading-5 text-slate-500">Xe Điện Phương Anh chỉ nhận xe VinFast có cà vẹt hoặc phiếu xuất xưởng.</span>
            {errors.document_type && <span id="valuation-document-error" className="mt-1.5 block text-xs font-semibold text-red-700">{errors.document_type}</span>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="text-sm font-extrabold text-slate-800">
              <label htmlFor="valuation-odo">Số km đã đi <span className="text-red-600">*</span></label>
              <Select id="valuation-odo" size="lg" className="mt-2.5" value={form.odo_range} onChange={(value) => updateField('odo_range', value)} options={odoOptions} />
            </div>
            <div className="text-sm font-extrabold text-slate-800">
              <label htmlFor="valuation-condition">Tình trạng xe <span className="text-red-600">*</span></label>
              <Select id="valuation-condition" size="lg" className="mt-2.5" value={form.condition} onChange={(value) => updateField('condition', value)} options={conditionOptions} />
            </div>
          </div>

          <label className="block text-sm font-extrabold text-slate-800" htmlFor="valuation-phone">Số điện thoại liên hệ <span className="text-red-600">*</span>
            <input id="valuation-phone" data-field="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(event) => updateField('phone', event.target.value)} placeholder="Số điện thoại hoặc Zalo" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'valuation-phone-error' : undefined} className={inputClass(Boolean(errors.phone))} />
            {errors.phone && <span id="valuation-phone-error" className="mt-1.5 block text-xs font-semibold text-red-700">{errors.phone}</span>}
          </label>

          <label className="block text-sm font-extrabold text-slate-800" htmlFor="valuation-note">Ghi chú thêm
            <textarea id="valuation-note" value={form.note} onChange={(event) => updateField('note', event.target.value)} rows={3} placeholder="Tình trạng máy, giấy tờ hoặc nhu cầu đổi xe…" className={`${inputClass(false)} resize-y`} />
          </label>

          <div>
            <p className="text-sm font-extrabold text-slate-800">Ảnh thực tế của xe <span className="text-red-600">*</span></p>
            <p id="valuation-images-help" className="mt-1.5 text-xs leading-5 text-slate-500">Tối đa 5 ảnh · JPG, PNG hoặc WEBP · tối đa 5MB/ảnh.</p>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={selectFiles} aria-describedby={errors.images ? 'valuation-image-error' : 'valuation-images-help'} />
            <button type="button" data-field="images" onClick={() => fileInputRef.current?.click()} aria-describedby={errors.images ? 'valuation-image-error' : 'valuation-images-help'} className={`mt-3 flex min-h-32 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-slate-50 p-5 text-center transition hover:border-vf-blue hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue ${errors.images ? 'border-red-400' : 'border-slate-200'}`}>
              <Camera size={30} className="mb-2 text-vf-blue" aria-hidden="true" /><span className="text-sm font-extrabold text-slate-900">Chọn ảnh để tải lên</span><span className="mt-1 text-xs font-medium text-slate-500">Có thể chọn nhiều ảnh cùng lúc</span>
            </button>
            {errors.images && <p id="valuation-image-error" role="alert" className="mt-2 text-xs font-semibold text-red-700">{errors.images}</p>}
            {previews.length > 0 && <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Ảnh đã chọn">{previews.map(({ file, url }, index) => <li key={`${file.name}-${file.lastModified}-${index}`} className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
              {/* Local object URLs are generated from the files selected by the customer. */}
              <img src={url} alt={`Ảnh xe đã chọn ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-center justify-between gap-2 p-2"><span className="truncate text-[11px] font-semibold text-slate-700">{file.name}</span><button type="button" onClick={() => removeFile(index)} aria-label={`Xóa ảnh ${file.name}`} className="flex size-8 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600"><X size={16} aria-hidden="true" /></button></div>
            </li>)}</ul>}
          </div>

          {progress !== null && <div className="rounded-xl bg-blue-50 p-3" aria-live="polite"><div className="mb-2 flex items-center justify-between text-xs font-bold text-blue-900"><span>Đang tải ảnh lên</span><span>{progress}%</span></div><div role="progressbar" aria-label="Tiến trình tải ảnh" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-2 overflow-hidden rounded-full bg-blue-100"><div className="h-full rounded-full bg-vf-blue transition-[width] duration-200" style={{ width: `${progress}%` }} /></div></div>}
          <button type="submit" disabled={submitting || documentType === 'none'} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-vf-blue px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-vf-blue-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" />{progress === null ? 'Đang gửi thông tin…' : `Đang tải ảnh ${progress}%…`}</> : 'Gửi yêu cầu định giá'}
          </button>
          <p className="text-center text-xs leading-5 text-slate-500">Chỉ hiển thị thành công sau khi máy chủ xác nhận yêu cầu.</p>
        </form>
      </section>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><p className="text-xs font-extrabold uppercase tracking-[0.15em] text-vf-blue">Quy trình trao đổi</p><h2 className="mt-2 text-xl font-extrabold text-slate-950">Minh bạch từng bước</h2><ul className="mt-5 space-y-5">{[
          ['Thông tin rõ ràng', 'Cửa hàng xem thông tin, ảnh xe và giấy tờ bạn cung cấp.'],
          ['Trao đổi trực tiếp', 'Nhân viên liên hệ để xác nhận tình trạng và thông tin xe.'],
          ['Thống nhất tại cửa hàng', 'Phương án thu cũ đổi mới được trao đổi sau khi kiểm tra thực tế.'],
        ].map(([title, description]) => <li key={title} className="flex gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-vf-blue"><CheckCircle2 size={18} aria-hidden="true" /></span><span><strong className="block text-sm text-slate-900">{title}</strong><span className="mt-1 block text-xs leading-5 text-slate-600">{description}</span></span></li>)}</ul></div>
        <div className="rounded-3xl bg-[#0b1d36] p-5 text-white sm:p-6"><ShieldCheck size={23} className="text-blue-200" aria-hidden="true" /><h2 className="mt-3 font-extrabold">Thông tin được dùng để tư vấn</h2><p className="mt-2 text-xs leading-5 text-blue-100">Gửi ảnh xe bạn muốn cửa hàng xem xét. Không gửi giấy tờ hoặc thông tin không liên quan.</p>{shop.phone && <a href={shop.phoneHref} className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-extrabold text-slate-950 hover:bg-blue-50">Gọi {shop.phone}</a>}</div>
      </aside>
    </div>
  </main>;
}
