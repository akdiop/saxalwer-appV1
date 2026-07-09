import { Alert, Platform } from 'react-native';

type ConfirmOptions = {
	title: string;
	message: string;
	confirmLabel: string;
	cancelLabel?: string;
	destructive?: boolean;
};

// Alert.alert's multi-button form is a no-op on react-native-web (it never
// renders a dialog and never calls onPress), so every "are you sure?" flow
// silently did nothing on web. This picks window.confirm on web and the
// native Alert everywhere else, behind the same call site.
export const confirmAction = (options: ConfirmOptions): Promise<boolean> => {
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
// Alert.alert('Title', 'message') silently does nothing on web. This picks
// window.alert on web and the native Alert everywhere else.
export const notify = (title: string, message: string): void => {
	if (Platform.OS === 'web') {
		if (typeof window !== 'undefined' && typeof window.alert === 'function') {
			window.alert(message ? `${title}\n\n${message}` : title);
		}
		return;
	}

	Alert.alert(title, message);
};
