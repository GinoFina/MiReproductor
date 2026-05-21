import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';

let showModalFn = null;

/**
 * Servicio global para llamar a CustomAlert de forma imperativa.
 * Reemplaza el uso de Alert.alert(...) de react-native.
 */
export const CustomAlertService = {
  alert: (title, message, buttons) => {
    if (showModalFn) {
      showModalFn(title, message, buttons);
    }
  }
};

export default function CustomAlert() {
  const [visible, setVisible] = useState(false);
  const [alertState, setAlertState] = useState({ title: '', message: '', buttons: [] });

  useEffect(() => {
    showModalFn = (title, message, buttons) => {
      // Por defecto, si no se proporcionan botones, ponemos uno de "OK"
      const btnList = buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }];
      setAlertState({ title, message, buttons: btnList });
      setVisible(true);
    };
  }, []);

  const handlePress = (onPress) => {
    setVisible(false);
    if (onPress) {
      // timeout corto para asegurar que el modal se cierre antes de ejecutar la acción
      setTimeout(() => {
        onPress();
      }, 100);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
      <Pressable style={styles.modalOverlay} onPress={() => setVisible(false)}>
        <Pressable style={styles.modalBox} onPress={e => e.stopPropagation()}>
          {alertState.title ? <Text style={styles.modalTitle}>{alertState.title}</Text> : null}
          {alertState.message ? <Text style={styles.modalMessage}>{alertState.message}</Text> : null}
          
          <View style={styles.modalActions}>
            {alertState.buttons.map((btn, idx) => {
              const isCancel = btn.style === 'cancel';
              const isDestructive = btn.style === 'destructive';
              
              return (
                <TouchableOpacity 
                  key={idx} 
                  style={[
                    styles.btn, 
                    isCancel ? styles.btnCancel : isDestructive ? styles.btnDestructive : styles.btnDefault
                  ]} 
                  onPress={() => handlePress(btn.onPress)}
                >
                  <Text 
                    style={[
                      styles.btnText, 
                      isCancel ? styles.btnTextCancel : isDestructive ? styles.btnTextDestructive : styles.btnTextDefault
                    ]}
                  >
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  modalBox: {
    backgroundColor: '#1e293b', 
    borderRadius: 16, 
    padding: 24, 
    width: '85%'
  },
  modalTitle: {
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#f8fafc', 
    marginBottom: 8
  },
  modalMessage: {
    fontSize: 15,
    color: '#94a3b8',
    marginBottom: 20
  },
  modalActions: {
    flexDirection: 'row', 
    justifyContent: 'flex-end', 
    gap: 12
  },
  btn: {
    paddingVertical: 10, 
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  btnDefault: {
    backgroundColor: '#6366f1'
  },
  btnDestructive: {
    backgroundColor: '#ef4444'
  },
  btnCancel: {
    backgroundColor: 'transparent'
  },
  btnText: {
    fontSize: 15,
    fontWeight: '600'
  },
  btnTextDefault: {
    color: '#f8fafc'
  },
  btnTextDestructive: {
    color: '#f8fafc'
  },
  btnTextCancel: {
    color: '#94a3b8'
  }
});
