import React, { useEffect, useState } from 'react';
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

type QueueEntry =
  | { mode: 'notify'; title: string; message: string }
  | {
      mode: 'confirm';
      title: string;
      message: string;
      confirmLabel: string;
      cancelLabel: string;
      destructive?: boolean;
      resolve: (value: boolean) => void;
    };

// Mounted once at the app root (see layouts/rootlayout.tsx). Gives notify()
// and confirmAction() (utils/confirm.ts) an on-brand modal to render into,
// instead of the browser's native window.alert/window.confirm or the
// platform Alert — none of which match the app's visual design.
//
// Requests are queued rather than replacing each other in place: if a
// notify() (e.g. a background storage-error toast) fired while a
// confirmAction() was still on screen, swapping the visible state in place
// would leave the confirm's resolver dangling — dismissing the newer
// notification would then resolve the *original* (unrelated, possibly
// destructive) confirmation as if the user had approved it. Queuing keeps
// every request's resolution tied only to its own dismissal.
export default function AppAlertHost() {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const current = queue[0] ?? null;

  useEffect(() => {
    registerNotifyHandler((title, message) => {
      setQueue((prev) => [...prev, { mode: 'notify', title, message }]);
    });
    registerConfirmHandler(
      (options) =>
        new Promise((resolve) => {
          setQueue((prev) => [
            ...prev,
            {
              mode: 'confirm',
              title: options.title,
              message: options.message,
              confirmLabel: options.confirmLabel,
              cancelLabel: options.cancelLabel ?? 'Annuler',
              destructive: options.destructive,
              resolve,
            },
          ]);
        })
    );
    return () => {
      registerNotifyHandler(null);
      registerConfirmHandler(null);
    };
  }, []);

  const close = (result: boolean) => {
    setQueue((prev) => {
      const [first, ...rest] = prev;
      if (first?.mode === 'confirm') {
        first.resolve(result);
      }
      return rest;
    });
  };

  return (
    <Modal visible={Boolean(current)} transparent animationType="fade" onRequestClose={() => close(false)}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {current ? (
            <>
              <Text style={styles.title}>{current.title}</Text>
              {current.message ? <Text style={styles.message}>{current.message}</Text> : null}
              <View style={styles.actions}>
                {current.mode === 'confirm' ? (
                  <Pressable style={styles.ghostBtn} onPress={() => close(false)}>
                    <Text style={styles.ghostText}>{current.cancelLabel}</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  style={[
                    styles.primaryBtn,
                    current.mode === 'confirm' && current.destructive && styles.destructiveBtn,
                  ]}
                  onPress={() => close(true)}
                >
                  <Text style={styles.primaryText}>
                    {current.mode === 'confirm' ? current.confirmLabel : 'Fermer'}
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
