// Upload a file to a Supabase signed-upload URL WITH progress + cancel.
//
// @supabase/storage-js `uploadToSignedUrl()` has no progress callback (it uses
// fetch). This mirrors its exact request shape with XMLHttpRequest so we can
// drive a progress bar and cancel mid-flight:
//   PUT {SUPABASE_URL}/storage/v1/object/upload/sign/{bucket}/{path}?token=…
//   header x-upsert: false   (do NOT set content-type — the browser sets the
//   multipart boundary; a File is a Blob so the SDK sends multipart FormData
//   with `cacheControl` + the file under an empty field name).
// Verified against @supabase/storage-js@2.110.0 dist/index.cjs.

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export type UploadProgress = { loaded: number; total: number };

const NETWORK_ERROR =
  "Yükleme başarısız oldu — bağlantını kontrol edip tekrar dene.";

export function uploadWithProgress(opts: {
  bucket: string;
  path: string;
  token: string;
  file: File;
  onProgress?: (p: UploadProgress) => void;
  signal?: AbortSignal;
}): Promise<void> {
  const { bucket, path, token, file, onProgress, signal } = opts;

  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const url =
      `${SUPABASE_URL}/storage/v1/object/upload/sign/${bucket}/${path}` +
      `?token=${encodeURIComponent(token)}`;

    // File is a Blob → the SDK builds multipart FormData (cacheControl + file).
    const form = new FormData();
    form.append("cacheControl", "3600");
    form.append("", file);

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    // Signed-upload URLs authorize via the token; apikey/authorization mirror a
    // normal browser client request and are harmless. NO content-type here.
    if (ANON_KEY) {
      xhr.setRequestHeader("apikey", ANON_KEY);
      xhr.setRequestHeader("authorization", `Bearer ${ANON_KEY}`);
    }
    xhr.setRequestHeader("x-upsert", "false");

    const onAbort = () => xhr.abort();

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.({ loaded: e.loaded, total: e.total });
    };
    xhr.onload = () => {
      signal?.removeEventListener("abort", onAbort);
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(NETWORK_ERROR));
    };
    xhr.onerror = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(new Error(NETWORK_ERROR));
    };
    xhr.onabort = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(new DOMException("Aborted", "AbortError"));
    };

    signal?.addEventListener("abort", onAbort, { once: true });
    xhr.send(form);
  });
}
