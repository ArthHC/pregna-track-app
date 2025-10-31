import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Dimensions, Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useThemeColors } from '../hooks/use-color-scheme';
import { ThemedText } from './themed-components';

const { width } = Dimensions.get('window');

interface ColorPickerProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
  style?: any;
}

// Paleta de cores mais ampla
const COLOR_PALETTE = [
  // Tons primários
  '#e74c3c', '#c0392b', '#f39c12', '#e67e22', '#f1c40f', '#d35400',
  // Tons de azul
  '#3498db', '#2980b9', '#1abc9c', '#16a085', '#27ae60', '#229954',
  // Tons de roxo/rosa
  '#9b59b6', '#8e44ad', '#e91e63', '#ad1457', '#673ab7', '#512da8',
  // Tons neutros
  '#34495e', '#2c3e50', '#95a5a6', '#7f8c8d', '#607d8b', '#455a64',
  // Tons pastéis
  '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43', '#ff6b6b',
  '#48dbfb', '#0abde3', '#006ba6', '#feca57', '#ff9ff3', '#54a0ff'
];

export function ColorPicker({ selectedColor, onColorSelect, style }: ColorPickerProps) {
  const colors = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleColorPress = (color: string) => {
    scale.value = withSpring(0.95, { duration: 100 }, () => {
      scale.value = withSpring(1, { duration: 100 });
    });
    onColorSelect(color);
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[styles.colorPreview, { backgroundColor: selectedColor, borderColor: colors.text + '30' }]}
        onPress={() => setModalVisible(true)}
      >
        <View style={styles.colorPreviewInner}>
          <Feather name="edit-2" size={16} color="#fff" />
        </View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity 
            style={styles.modalBackdrop} 
            onPress={() => setModalVisible(false)}
            activeOpacity={1}
          />
          
          <Animated.View style={[
            styles.colorModal, 
            { backgroundColor: colors.backgroundItems },
            animatedStyle
          ]}>
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>Escolher Cor</ThemedText>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.colorGrid}>
              {COLOR_PALETTE.map((color, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.selectedColorOption
                  ]}
                  onPress={() => handleColorPress(color)}
                >
                  {selectedColor === color && (
                    <Feather name="check" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.colorInfo}>
              <View style={[styles.selectedColorDisplay, { backgroundColor: selectedColor }]} />
              <ThemedText style={styles.colorCode}>{selectedColor.toUpperCase()}</ThemedText>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  colorPreview: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  colorPreviewInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  colorModal: {
    width: width * 0.85,
    maxWidth: 350,
    borderRadius: 16,
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  colorOption: {
    width: (width * 0.85 - 40 - 50) / 6, // 6 cores por linha
    height: (width * 0.85 - 40 - 50) / 6,
    borderRadius: ((width * 0.85 - 40 - 50) / 6) / 2,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  selectedColorOption: {
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 5,
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  colorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  selectedColorDisplay: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  colorCode: {
    fontSize: 16,
    fontFamily: 'monospace',
    fontWeight: '600',
  },
});