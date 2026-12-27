import SlideView from '@/components/slideView';
import { AppState, createInitialState, createSlide, reducer, Slide } from '@/helpers/state';
import { updateData, retrieveData } from '@/helpers/storage';
import React, { JSX, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import styles from '@/styles';

const PRIVACY_POLICY_URL = 'https://github.com/poooow/bCounter/blob/master/privacy_policy.md';

export default function Home(): JSX.Element {
  const colorScheme = useColorScheme();
  const [initialState] = useState(() => createInitialState(colorScheme === 'dark'));
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isStorageReady, setIsStorageReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const listRef = useRef<FlatList<Slide | null>>(null);
  const { width } = useWindowDimensions();
  const pages = useMemo(() => [...state.slides, null], [state.slides]);
  const pageIndex = Math.min(state.currentSlideId, pages.length - 1);

  const loadSavedState = useCallback(async () => {
    try {
      const savedState = await retrieveData(initialState);
      if (savedState) dispatch({ type: 'hydrate', state: savedState });
      setIsStorageReady(true);
      setStorageError(null);
    } catch (error) {
      console.error('Unable to load saved counter data:', error);
      setStorageError('Saved data could not be loaded. Changes may not be saved.');
    } finally {
      setIsLoaded(true);
    }
  }, [initialState]);

  useEffect(() => {
    let active = true;
    retrieveData(initialState)
      .then(savedState => {
        if (!active) return;
        if (savedState) dispatch({ type: 'hydrate', state: savedState });
        setIsStorageReady(true);
        setStorageError(null);
      })
      .catch(error => {
        if (!active) return;
        console.error('Unable to load saved counter data:', error);
        setStorageError('Saved data could not be loaded. Changes may not be saved.');
      })
      .finally(() => {
        if (active) setIsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [initialState]);

  const saveState = useCallback(async (nextState: AppState) => {
    try {
      await updateData(nextState);
      setStorageError(null);
    } catch (error) {
      console.error('Unable to save counter data:', error);
      setStorageError('Changes could not be saved. Tap to retry.');
    }
  }, []);

  useEffect(() => {
    if (!isStorageReady) return;
    const timeout = setTimeout(() => {
      void saveState(state);
    }, 300);
    return () => clearTimeout(timeout);
  }, [isStorageReady, saveState, state]);

  useEffect(() => {
    listRef.current?.scrollToIndex({ index: pageIndex, animated: false });
  }, [pageIndex, width]);

  const onScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    if (index !== state.currentSlideId) dispatch({ type: 'selectSlide', index });
  }, [state.currentSlideId, width]);

  const openPrivacyPolicy = useCallback(async () => {
    setIsMenuVisible(false);
    try {
      await Linking.openURL(PRIVACY_POLICY_URL);
    } catch (error) {
      console.error('Unable to open the privacy policy:', error);
      Alert.alert('Unable to open link', 'Please try again later.');
    }
  }, []);

  const retryStorage = useCallback(() => {
    if (isStorageReady) {
      void saveState(state);
    } else {
      void loadSavedState();
    }
  }, [isStorageReady, loadSavedState, saveState, state]);

  const renderPage = useCallback(({ item, index }: { item: Slide | null; index: number }) => {
    if (!item) {
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add counter"
          onPress={() => dispatch({ type: 'addSlide', slide: createSlide() })}
          style={[styles.lastSwipe, { width }]}
        >
          <Text style={[styles.lastSwipeText, { color: state.isDarkMode ? '#666' : '#ccc' }]}>+</Text>
        </Pressable>
      );
    }

    return (
      <View style={{ width }}>
        <SlideView
          key={index}
          slideId={index}
          slide={item}
          isAdvancedMode={state.isAdvancedMode}
          isDarkMode={state.isDarkMode}
          setCounterName={name => dispatch({ type: 'setCounterName', name })}
          setDrinkName={name => dispatch({ type: 'setDrinkName', name })}
          increment={() => dispatch({ type: 'increment', time: Date.now() })}
          decrement={() => dispatch({ type: 'decrement' })}
          rotateIcon={() => dispatch({ type: 'rotateIcon' })}
          clear={() => dispatch({ type: 'clear' })}
        />
      </View>
    );
  }, [state.isAdvancedMode, state.isDarkMode, width]);

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <Text>Loading counters…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: state.isDarkMode ? '#000' : '#fff' }]}>
      <View style={[styles.menu, { backgroundColor: state.isDarkMode ? '#000' : '#fff' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          onPress={() => setIsMenuVisible(true)}
        >
          <Text style={[styles.menuTrigger, { color: state.isDarkMode ? '#666' : '#ccc' }]}>&#x22EE;</Text>
        </Pressable>
      </View>
      {storageError ? (
        <Pressable accessibilityRole="button" onPress={retryStorage} style={styles.storageError}>
          <Text style={styles.storageErrorText}>{storageError}</Text>
        </Pressable>
      ) : null}
      <FlatList
        ref={listRef}
        data={pages}
        extraData={state}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={pageIndex}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        keyExtractor={(item) => item?.id ?? 'add-counter'}
        renderItem={renderPage}
        onMomentumScrollEnd={onScrollEnd}
        onScrollToIndexFailed={() => {
          listRef.current?.scrollToOffset({ offset: width * pageIndex, animated: false });
        }}
      />
      <Modal
        animationType="fade"
        transparent
        visible={isMenuVisible}
        onRequestClose={() => setIsMenuVisible(false)}
      >
        <Pressable style={styles.menuBackdrop} onPress={() => setIsMenuVisible(false)}>
          <View style={styles.menuOptions}>
            <Pressable onPress={openPrivacyPolicy} style={styles.menuOption}>
              <Text style={styles.menuItem}>Privacy policy</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                dispatch({ type: 'setAdvancedMode', enabled: !state.isAdvancedMode });
                setIsMenuVisible(false);
              }}
              style={styles.menuOption}
            >
              <Text style={styles.menuItem}>{state.isAdvancedMode ? 'Disable ' : ''}Advanced mode</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                dispatch({ type: 'setDarkMode', enabled: !state.isDarkMode });
                setIsMenuVisible(false);
              }}
              style={styles.menuOption}
            >
              <Text style={styles.menuItem}>{state.isDarkMode ? 'Disable ' : ''}Dark mode</Text>
            </Pressable>
            {state.currentSlideId < state.slides.length ? (
              <Pressable
                onPress={() => {
                  dispatch({ type: 'deleteSlide' });
                  setIsMenuVisible(false);
                }}
                style={styles.menuOption}
              >
                <Text style={styles.menuItem}>Delete counter</Text>
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
