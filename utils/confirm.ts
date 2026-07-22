import { Alert, Platform } from 'react-native';

type ConfirmOptions = {
	title: string;
	message: string;
	confirmLabel: string;
	cancelLabel?: string;
	destructive?: boolean;
};

type NotifyHandler = (title: string, message: string) => void;
type ConfirmHandler = (options: ConfirmOptions) => Promise<boolean>;

// AppAlertHost (mounted once at the app root) registers itself here so that
// notify()/confirmAction() can trigger an on-brand modal instead of the
// browser's native window.alert/window.confirm (react-native-web has no
// styled equivalent of Alert.alert) or the native Alert, which looks
// inconsistent with the rest of the app's design.
let notifyHandler: NotifyHandler | null = null;
let confirmHandler: ConfirmHandler | null = null;

export const registerNotifyHandler = (handler: NotifyHandler | null): void => {
	notifyHandler = handler;
};

export const registerConfirmHandler = (handler: ConfirmHandler | null): void => {
	confirmHandler = handler;
};

// Alert.alert's multi-button form is a no-op on react-native-web (it never
// renders a dialog and never calls onPress), so every "are you sure?" flow
// silently did nothing on web. AppAlertHost fixes this uniformly; the
// window.confirm/Alert.alert branches below are a safety net only used if
// the host hasn't mounted yet (should not happen in practice).
export const confirmAction = (options: ConfirmOptions): Promise<boolean> => {
	if (confirmHandler) {
		return confirmHandler(options);
	}

	if (Platform.OS === 'web') {
		const confirmed =
			typeof window !== 'undefined' && typeof window.confirm === 'function'
				? window.confirm(`${options.title}\n\n${options.message}`)
				: true;
		return Promise.resolve(confirmed);
	}

	return new Promise((resolve) => {
		Alert.alert(options.title, options.message, [
			{ text: options.cancelLabel ?? 'Annuler', style: 'cancel', onPress: () => resolve(false) },
			{
				text: options.confirmLabel,
				style: options.destructive ? 'destructive' : 'default',
				onPress: () => resolve(true),
			},
		]);
	});
};

// Same problem as confirmAction, but for single-button "info" alerts:
// Alert.alert never renders on react-native-web, so a bare
// Alert.alert('Title', 'message') silently does nothing on web.
export const notify = (title: string, message: string): void => {
	if (notifyHandler) {
		notifyHandler(title, message);
		return;
	}

	if (Platform.OS === 'web') {
		if (typeof window !== 'undefined' && typeof window.alert === 'function') {
			window.alert(message ? `${title}\n\n${message}` : title);
		}
		return;
	}

	Alert.alert(title, message);
};
