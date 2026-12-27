import Constants from 'expo-constants';
import { Dimensions, StyleSheet } from 'react-native';

const textColor = '#555555';
const textColorLight = '#cccccc';
const backgroundColor = '#ffffff';

const STATUSBAR_HEIGHT = Constants.statusBarHeight;

export default StyleSheet.create({
    screen: {
        flex: 1,
    },
    loading: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    menu: {
        marginTop: STATUSBAR_HEIGHT,
        height: 56,
        alignItems: 'flex-end'
    },
    menuBackdrop: {
        flex: 1,
        alignItems: 'flex-end',
        justifyContent: 'flex-start',
        paddingTop: STATUSBAR_HEIGHT + 48,
        paddingRight: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
    },
    menuOptions: {
        minWidth: 180,
        paddingVertical: 6,
        backgroundColor: '#fff',
        elevation: 8,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
    },
    menuOption: {
        minHeight: 44,
        justifyContent: 'center',
    },
    menuTrigger: {
        fontSize: 35,
        width: 40,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    menuItem: {
        paddingLeft: 10,
        paddingTop: 5,
        paddingBottom: 5,
        fontSize: 15,
        color: textColor,
    },
    storageError: {
        marginHorizontal: 12,
        marginBottom: 8,
        padding: 10,
        backgroundColor: '#8b1e1e',
        borderRadius: 6,
    },
    storageErrorText: {
        color: '#fff',
        textAlign: 'center',
    },
    content: {
        marginTop: STATUSBAR_HEIGHT + 40,
        backgroundColor: backgroundColor,
        alignItems: 'center',
        justifyContent: 'space-between',
        height: Dimensions.get('window').height - STATUSBAR_HEIGHT - 90,
    },
    drinkNameInput: {
        fontSize: 40,
        color: textColorLight,
    },
    counterName: {
        height: 35,
    },
    counterNameInput: {
        fontSize: 30,
        color: textColorLight,
    },
    counter: {
        textAlign: 'center',
        fontSize: 80,
    },
    buttons: {
        flexDirection: 'row',
        height: 84,
    },
    buttonPlus: {
        backgroundColor: textColor,
        borderColor: textColor,
        borderWidth: 2,
        color: '#fff',
        width: 75,
        height: 75,
        padding: 4,
        margin: 5,
        borderRadius: 100,
        fontSize: 45,
        fontWeight: 'bold',
        overflow: 'hidden',
        textAlign: 'center',
    },
    buttonMinus: {
        backgroundColor: 'transparent',
        borderColor: textColor,
        borderWidth: 2,
        color: textColor,
        width: 75,
        height: 75,
        padding: 4,
        margin: 5,
        borderRadius: 100,
        fontSize: 45,
        fontWeight: 'bold',
        overflow: 'hidden',
        textAlign: 'center',
        zIndex: 99
    },
    buttonClear: {
        backgroundColor: 'transparent',
        borderColor: textColor,
        borderWidth: 2,
        width: 75,
        height: 75,
        padding: 11,
        margin: 5,
        borderRadius: 100,
        fontSize: 35,
        fontWeight: 'bold',
        overflow: 'hidden',
        textAlign: 'center',
    },
    stats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '90%',
        height: 130,
    },
    logItem: {
        fontSize: 15,
        color: textColorLight,
        lineHeight: 21,
    },
    graph: {
        height: 130,
        width: '40%',
        marginLeft: 20,
    },
    lastSwipe: {
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
    },
    lastSwipeText: {
        fontSize: 150,
        color: textColorLight,
    }
});