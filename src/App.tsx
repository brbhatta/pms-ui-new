import {useEffect, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {ToastContainer} from 'react-toastify';
import {useWindowSize} from '@app/hooks/useWindowSize';
import {calculateWindowSize} from '@app/utils/helpers';
import {setWindowSize} from '@app/store/reducers/ui';
import ReactGA from 'react-ga4';


import {useAppDispatch, useAppSelector} from '@app/store/store';
import {Loading} from '@app/components/Loading';
import {AppRoutes} from "@app/routes/AppRoutes.tsx";
import {StateContextProvider} from "@framework/state";
import {entityStateStore} from "@framework/state/store/entityStateStore.ts";

const {VITE_NODE_ENV} = import.meta.env;

const App = () => {
    const windowSize = useWindowSize();
    const screenSize = useAppSelector((state) => state.ui.screenSize);
    const dispatch = useAppDispatch();
    const location = useLocation();

    const [isAppLoading, setIsAppLoading] = useState(false);

    useEffect(() => {
        const size = calculateWindowSize(windowSize.width);
        if (screenSize !== size) {
            dispatch(setWindowSize(size));
        }
    }, [windowSize]);

    useEffect(() => {
        if (location && location.pathname && VITE_NODE_ENV === 'production') {
            ReactGA.send({
                hitType: 'pageview',
                page: location.pathname,
            });
        }
    }, [location]);

    if (isAppLoading) {
        return <Loading/>;
    }

    return (
        <>
            <StateContextProvider store={entityStateStore}>
                <AppRoutes/>
                <ToastContainer
                    autoClose={3000}
                    draggable={false}
                    position="top-right"
                    hideProgressBar={false}
                    newestOnTop
                    closeOnClick
                    rtl={false}
                    pauseOnHover
                />
            </StateContextProvider>
        </>
    );
};

export default App;
