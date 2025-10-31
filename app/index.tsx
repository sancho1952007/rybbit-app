import SetupPage from '@/components/setup';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

export default function () {
  const [url, setURL] = useState<null | string>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const insets = useSafeAreaInsets();
  const webviewRef = useRef<WebView>(null);

  // Load stored URL if it is present or just set the loaded to true. When the isLoaded is true and the url is null, we show the setup page.
  useLayoutEffect(() => {
    AsyncStorage.getItem('rybbit-instance-url').then(val => {
      if (val) {
        setURL(val);
      }
      setIsLoaded(true);
    });
  }, []);

  // This is to handle Android back button presses so that webview goes back when possible and when end reached, shows exit confirmation
  useEffect(() => {
    const backAction = () => {
      if (canGoBack && webviewRef.current) {
        // If WebView can go back, navigate back in WebView
        webviewRef.current.goBack();
      } else {
        // Otherwise, show exit confirmation
        Alert.alert('Exit App?', 'Are you sure you want to exit the app?', [
          {
            text: 'Cancel',
            onPress: () => null,
            style: 'cancel',
          },
          { text: 'YES', onPress: () => BackHandler.exitApp() },
        ]);
      }
      return true;
    };


    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [canGoBack]);

  return (
    isLoaded ? (
      url ? (
        <>
          <StatusBar
            // Hide on Android
            hidden={Platform.OS === 'android'}
          />
          <WebView
            ref={webviewRef}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            source={{ uri: url }}
            pullToRefreshEnabled={true}
            style={{
              flex: 1,
              backgroundColor: '#141414',
              paddingTop: insets.top,
            }}
            originWhitelist={['*']}
            setBuiltInZoomControls={false}
            setDisplayZoomControls={false}
            // For iOS back swipe gesture support
            allowsBackForwardNavigationGestures={true}
            onNavigationStateChange={(navState) => {
              // Update canGoBack state whenever navigation changes
              setCanGoBack(navState.canGoBack);
            }}
            // Prevent zooming
            injectedJavaScript={`(function() {
  const meta = document.createElement('meta'); meta.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'); meta.setAttribute('name', 'viewport'); document.getElementsByTagName('head')[0].appendChild(meta);
})();`}
            // Disallow navigation to unauthorized URLs inside this webview
            onShouldStartLoadWithRequest={(request) => {
              // request.url is the URL being navigated to
              if (request.url.startsWith(url)) {
                return true;  // allow navigation
              } else {
                if (request.url === 'about:blank' || request.url === 'about:srcdoc') {
                  return true; // allow these loads
                }
                Linking.openURL(request.url);
                return false; // block navigation
              }
            }}
          />
        </>
      ) : (
        <SetupPage setUrlFunction={setURL} />
      )
    ) : (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#141414'
      }}>
        <ActivityIndicator size={'large'} color={'white'} />
        <Text style={{
          marginTop: 20,
          fontSize: 18,
          color: 'white'
        }}>Checking Config</Text>
      </View>
    )
  );
}
