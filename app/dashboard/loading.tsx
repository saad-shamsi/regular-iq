import { Card, CardContent } from "@/components/ui/card";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="skeleton h-8 w-48 mb-2" />
        <div className="skeleton h-5 w-72" />
      </div>
      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-1 border-gray-200">
          <CardContent className="p-6 flex items-center justify-center">
            <div className="skeleton w-[200px] h-[200px] rounded-full" />
          </CardContent>
        </Card>
        <div className="lg:col-span-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-gray-200">
              <CardContent className="p-5">
                <div className="skeleton h-4 w-24 mb-3" />
                <div className="skeleton h-8 w-16 mb-2" />
                <div className="skeleton h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-gray-200"><CardContent className="p-5"><div className="skeleton h-6 w-36 mb-4" />{[1,2,3].map((i)=>(<div key={i} className="skeleton h-16 w-full mb-3 rounded-lg" />))}</CardContent></Card>
        <Card className="border-gray-200"><CardContent className="p-5"><div className="skeleton h-6 w-36 mb-4" />{[1,2,3,4].map((i)=>(<div key={i} className="skeleton h-12 w-full mb-3 rounded-lg" />))}</CardContent></Card>
      </div>
    </div>
  );
}
