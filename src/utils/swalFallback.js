// Simple fallback for sweetalert2 when the package isn't installed.
const SwalFallback = {
	fire: (opts) => {
		if (typeof window === 'undefined') return Promise.resolve({ isConfirmed: false });
		// support both string and object usage
		const title = typeof opts === 'string' ? opts : (opts?.title || '');
		const text = typeof opts === 'object' ? (opts.text || '') : '';
		window.alert(title + (text ? '\n' + text : ''));
		return Promise.resolve({ isConfirmed: true });
	},
	// minimal helpers if code expects these
	close: () => {},
	mixin: () => SwalFallback
};

export default SwalFallback;
