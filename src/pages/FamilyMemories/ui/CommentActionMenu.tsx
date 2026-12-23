import { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import { More } from '@/shared/ui';
import { LINE_NORMAL } from '../constants';
import { MenuPosition } from '../model/types';
import { styles } from './styles';

export function CommentActionMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  const menuAnchorRef = useRef<View>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({ top: 0, left: 0 });

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    if (isMenuOpen) {
      closeMenu();
      return;
    }

    menuAnchorRef.current?.measureInWindow((x, y, width, height) => {
      setMenuPosition({
        top: y + height + 8,
        left: x + width - 104,
      });
      setIsMenuOpen(true);
    });
  };

  const handleEdit = () => {
    closeMenu();
    onEdit();
  };

  const handleDelete = () => {
    closeMenu();
    onDelete();
  };

  return (
    <View ref={menuAnchorRef} collapsable={false}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="댓글 수정 및 삭제"
        hitSlop={8}
        style={({ pressed }) => [styles.commentMoreButton, pressed && styles.pressed]}
        onPress={toggleMenu}
      >
        <More size={24} color={LINE_NORMAL} />
      </Pressable>
      <Modal transparent visible={isMenuOpen} animationType="none" onRequestClose={closeMenu}>
        <View style={styles.actionMenuLayer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="댓글 메뉴 닫기"
            style={styles.actionMenuBackdrop}
            onPress={closeMenu}
          />
          <View style={[styles.actionMenu, menuPosition]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="댓글 수정"
              style={({ hovered, pressed }) => [
                styles.actionMenuItem,
                styles.actionMenuEditItem,
                hovered && styles.actionMenuHoveredItem,
                pressed && styles.pressed,
              ]}
              onPress={handleEdit}
            >
              <Text style={styles.actionMenuText}>수정</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="댓글 삭제"
              style={({ hovered, pressed }) => [
                styles.actionMenuItem,
                hovered && styles.actionMenuHoveredItem,
                pressed && styles.pressed,
              ]}
              onPress={handleDelete}
            >
              <Text style={styles.actionMenuText}>삭제</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
