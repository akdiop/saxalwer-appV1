import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { registerConfirmHandler, registerNotifyHandler } from '../utils/confirm';

const COLORS = {
  deepGreen: '#1A3C34',
  cocoa: '#4A2F27',
  beige: '#F5F1E6',
  terracotta: '#A65D40',
  destructive: '#B23A2E',
  border: '#E8DCCB',
};

type AlertState =
  | { mode: 'notify'; title: string; message: string }
  | {
      mode: 'confirm';
      title: string;
      message: string;
      confirmLabel: string;
      cancelLabel: string;
      destructive?: boolean;
    };

// Mounted once at the app root (see layouts/rootlayout.tsx). Gives notify()
// and confirmAction() (utils/confirm.ts) an on-brand modal to render into,
// instead of the browser's native window.alert/window.confirm or the
// platform Alert — none of which match the app's visual design.
export default function AppAlertHost() {
  const [state, setState] = useState<AlertState | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  useEffect(() => {
    registerNotifyHandler((title, message) => {
      setState({ mode: 'notify', title, message });
    });
    registerConfirmHandler(
      (options) =>
        new Promise((resolve) => {
          resolveRef.current = resolve;
          setState({
            mode: 'confirm',
            title: options.title,
            message: options.message,
            confirmLabel: options.confirmLabel,
            cancelLabel: options.cancelLabel ?? 'Annuler',
            destructive: options.destructive,
          });
        })
    );
    return () => {
      registerNotifyHandler(null);
      registerConfirmHandler(null);
    };
  }, []);

  const close = (result?: boolean) => {
    if (resolveRef.current) {
      resolveRef.current(result ?? false);
      resolveRef.current = null;
    }
    setState(null);
  };

  return (
    <Modal visible={Boolean(state)} transparent animationType="fade" onRequestClose={() => close(false)}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {state ? (
            <>
              <Text style={styles.title}>{state.title}</Text>
              {state.message ? <Text style={styles.message}>{state.message}</Text> : null}
              <View style={styles.actions}>
                {state.mode === 'confirm' ? (
                  <Pressable style={styles.ghostBtn} onPress={() => close(false)}>
                    <Text style={styles.ghostText}>{state.cancelLabel}</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  style={[
                    styles.primaryBtn,
                    state.mode === 'confirm' && state.destructive && styles.destructiveBtn,
                  ]}
                  onPress={() => close(true)}
                >
                  <Text style={styles.primaryText}>
                    {state.mode === 'confirm' ? state.confirmLabel : 'Fermer'}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(26, 60, 52, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.beige,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.deepGreen,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: `${COLORS.cocoa}CC`,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    backgroundColor: COLORS.deepGreen,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  destructiveBtn: {
    backgroundColor: COLORS.destructive,
  },
  primaryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  ghostBtn: {
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: `${COLORS.cocoa}33`,
  },
  ghostText: {
    color: COLORS.cocoa,
    fontSize: 14,
    fontWeight: '600',
  },
});
