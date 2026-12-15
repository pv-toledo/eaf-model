import Header from "@/components/header";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
    return (
        <main className="flex flex-col min-h-screen">
            <Header />
            <div className="flex flex-col">
                {children}
            </div>
        </main>
    )
}