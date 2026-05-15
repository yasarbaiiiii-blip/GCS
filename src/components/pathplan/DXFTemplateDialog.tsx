import React, { useState, useCallback, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import dxftTemplates, { DXFTemplateEntry } from '../../assets/dxftTemplates';
import { loadDXFTemplateContent } from '../../assets/dxfTemplateLoader';

interface DXFTemplateDialogProps {
  visible: boolean;
  onClose: () => void;
  onLoadTemplate: (content: string, fileName: string, visibleLayers: string[]) => void;
}

export const DXFTemplateDialog: React.FC<DXFTemplateDialogProps> = ({
  visible,
  onClose,
  onLoadTemplate,
}) => {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSelectTemplate = useCallback(async (tpl: DXFTemplateEntry) => {
    setLoading(tpl.id);
    try {
      const content = await loadDXFTemplateContent(tpl.id);
      // Automatically show all layers, since user can filter them in the next screen
      onLoadTemplate(content, tpl.name, tpl.layers);
    } catch (err: any) {
      Alert.alert('Template Load Failed', String(err?.message || err || 'Unknown error'));
    } finally {
      setLoading(null);
    }
  }, [onLoadTemplate]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const getTemplateNumber = (index: number) => String(index + 1);

  const renderItem = ({ item, index }: { item: DXFTemplateEntry; index: number }) => {
    const isLoading = loading === item.id;

    return (
      <TouchableOpacity
        style={styles.templateCard}
        onPress={() => handleSelectTemplate(item)}
        activeOpacity={0.7}
        disabled={isLoading}
      >
        <View style={styles.templateNumberBadge}>
          <Text style={styles.templateNumberText}>{getTemplateNumber(index)}</Text>
        </View>
        <View style={styles.templateInfo}>
          <Text style={styles.templateName} numberOfLines={1}>{item.displayName}</Text>
          <Text style={styles.templateDesc} numberOfLines={2}>{item.description}</Text>
        </View>
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="small" color={colors.accent} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <View style={styles.header}>
            <MaterialCommunityIcons name="file-cad" size={22} color={colors.accent} />
            <Text style={styles.headerTitle}>CHOOSE A TEMPLATE</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <FlatList
            data={dxftTemplates}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.templateList}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialog: {
    backgroundColor: colors.panelBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
    maxWidth: 560,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateList: {
    padding: 16,
  },
  columnWrapper: {
    gap: 12,
    marginBottom: 12,
  },
  templateCard: {
    flex: 1,
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 12,
    aspectRatio: 1,
    justifyContent: 'center',
  },
  templateNumberBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent + '20',
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateNumberText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.accent,
  },
  templateInfo: {
    alignItems: 'center',
    gap: 4,
  },
  templateName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  templateDesc: {
    fontSize: 10,
    color: colors.textSecondary,
    lineHeight: 13,
    textAlign: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
