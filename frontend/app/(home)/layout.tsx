import Header from "@/components/header";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
    return (
        <main className="flex flex-col min-h-screen">
            <Header />
            <div className="w-full flex-1 px-4 sm:px-6 lg:px-10">
                <main className="mx-auto w-full max-w-7xl py-8 lg:py-12">{children}</main>
            </div>
        </main>
    )
}