import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import BreadcrumbBar from './BreadcrumbBar';
import Footer from './Footer';
import ChatWidget from "./ChatWidget";
import ScrollToTopButton from '../common/ScrollToTopButton';

function MainLayout() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (!hash) {
            window.scrollTo(0, 0);
            return;
        }
        const timer = window.setTimeout(() => {
            document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
        return () => window.clearTimeout(timer);
    }, [pathname, hash]);

    return (
        <>
            <Header />
            <BreadcrumbBar />

            <main>
                <Outlet />
            </main>

            <Footer />
            <ScrollToTopButton />
            <ChatWidget />
        </>
    );
}
export default MainLayout;
