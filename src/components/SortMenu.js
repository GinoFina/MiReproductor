import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';

export default function SortMenu({ visible, onClose, options, currentSortBy, onSelect, menuStyle }) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.menuContainer, menuStyle]}>
              {options.map((option, index) => {
                const isSelected = currentSortBy === option.value;
                return (
                  <View key={option.value}>
                    <TouchableOpacity
                      style={styles.menuItem}
                      onPress={() => {
                        onSelect(option.value);
                        onClose();
                      }}
                    >
                      <Text style={[styles.menuText, isSelected && styles.menuTextSelected]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                    {/* Línea divisoria muy simple (azul oscura) excepto el último elemento */}
                    {index < options.length - 1 && <View style={styles.separator} />}
                  </View>
                );
              })}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  menuContainer: {
    position: 'absolute',
    top: 140, // Aproximadamente debajo del botón de ordenar en la mayoría de pantallas
    left: 20,
    backgroundColor: '#1e293b', // Fondo acorde al estilo
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155', // Borde sutil
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    paddingVertical: 4,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuText: {
    color: '#f8fafc',
    fontSize: 15,
  },
  menuTextSelected: {
    color: '#6366f1', // Color primario para el seleccionado
    fontWeight: 'bold',
  },
  separator: {
    height: 1,
    backgroundColor: '#3b82f6', // Linea divisoria azul simple como pidió el usuario, pero adaptada al dark mode
    marginHorizontal: 16,
    opacity: 0.3,
  },
});
