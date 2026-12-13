// Dipakai di client (validasi cepat) DAN server action (validasi ulang, wajib).

export type RegistrationData = {
    fullName: string;
    nik: string;
    kk: string;
    phone: string;
    city: string;
    district: string;
    village: string;
};

export type FieldErrors = Partial<Record<keyof RegistrationData, string>>;

export const NIK_RE = /^\d{16}$/;
export const PHONE_RE = /^08\d{8,11}$/;
export const OTP_RE = /^\d{6}$/;
export const NAME_RE = /^[\p{L}\s.'-]{3,100}$/u;

export const emptyRegistration: RegistrationData = {
    fullName: "", nik: "", kk: "", phone: "", city: "", district: "", village: "",
};

export function validatePersonal(d: RegistrationData): FieldErrors {
    const e: FieldErrors = {};
    if (!NAME_RE.test(d.fullName.trim())) e.fullName = "Isi nama lengkap sesuai KTP.";
    if (!NIK_RE.test(d.nik)) e.nik = "NIK harus 16 angka.";
    if (!NIK_RE.test(d.kk)) e.kk = "Nomor KK harus 16 angka.";
    return e;
}

export function validateContact(d: RegistrationData): FieldErrors {
    const e: FieldErrors = {};
    if (!PHONE_RE.test(d.phone)) e.phone = "Isi nomor ponsel yang benar, contoh 08123456789.";
    if (d.city.trim().length < 2) e.city = "Isi kabupaten atau kota.";
    if (d.district.trim().length < 2) e.district = "Isi kecamatan.";
    if (d.village.trim().length < 2) e.village = "Isi desa atau kelurahan.";
    return e;
}

export const validateAll = (d: RegistrationData): FieldErrors => ({
    ...validatePersonal(d),
    ...validateContact(d),
});

export type RecipientEdit = Pick<RegistrationData, "fullName" | "phone" | "city" | "district" | "village">;

/** Validasi data pendaftar yang boleh diedit admin (NIK dan KK tidak ikut). */
export function validateRecipientEdit(d: RecipientEdit): FieldErrors {
    return {
        ...(NAME_RE.test(d.fullName.trim()) ? {} : { fullName: "Isi nama lengkap." }),
        ...validateContact({ ...emptyRegistration, ...d }),
    };
}