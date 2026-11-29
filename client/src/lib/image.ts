/* Cloudinary delivery URLs.
   Uploads are stored at full size (a cover can be several MB). Cloudinary can resize
   and re-encode on the fly when a transformation is inserted after `/upload/`, so the
   browser only downloads what it actually draws, in the best format it supports
   (AVIF / WebP via f_auto) at automatic quality. Anything that is not a plain
   Cloudinary upload URL (Google avatars, blob: previews) is passed through untouched. */

const CLOUDINARY_UPLOAD = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

type Size = {
    /** CSS pixel width the image is drawn at (its widest layout). */
    w: number;
    /** CSS pixel height. When given, the image is cropped to this box around its subject. */
    h?: number;
};

function transform(match: RegExpExecArray, w: number, h?: number) {
    const resize = h ? `c_fill,g_auto,w_${w},h_${h}` : `c_limit,w_${w}`;
    return `${match[1]}f_auto,q_auto,${resize}/${match[2]}`;
}

/** Props for an `<img>`: a right-sized `src` plus a 2x `srcSet` for dense screens. */
export function cld(url: string | null | undefined, { w, h }: Size): { src: string; srcSet?: string } {
    if (!url) return { src: "" };

    const match = CLOUDINARY_UPLOAD.exec(url);
    if (!match) return { src: url };

    const x1 = transform(match, w, h);
    const x2 = transform(match, w * 2, h ? h * 2 : undefined);

    return { src: x1, srcSet: `${x1} 1x, ${x2} 2x` };
}
