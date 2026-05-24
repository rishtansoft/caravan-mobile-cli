import { RemoveData } from '../screens/AsyncStorage/AsyncStorage';
import { logout } from './UserData';
import store from '../store/store';
import SocketService from '../screens/ui/Socket/index';
import LocationTrackingService from '../screens/ui/LocationTracking/LocationTrackingService';
export const handleLogout = async () => {
    const socketService = SocketService.getInstance();

    try {

        await LocationTrackingService.getInstance().stopTracking().catch(() => {});
        socketService.disconnect()
        // Redux state'ni tozalas
        RemoveData('user_id')
        RemoveData('token')
        RemoveData('role')
        RemoveData('inlogin')
        RemoveData('user_id_passwor')
        RemoveData('user_data')
        RemoveData('user_data_2')
        store.dispatch(logout());
        // Qo'shimcha storage keylarni ham o'chirish kerak bo'lsa shu yerga qo'shing

        return true;
    } catch (error) {
        console.error('Logout error:', error);
        return false;
    }
};