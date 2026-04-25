import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const certData = [
  { employee: "Maria Santos", cert: "Food Handler Certificate", status: "active", expiry: "Sep 15, 2025" },
  { employee: "Maria Santos", cert: "First Aid", status: "expiring_soon", expiry: "May 1, 2025" },
  { employee: "James Wilson", cert: "Food Handler Certificate", status: "active", expiry: "Nov 20, 2025" },
  { employee: "James Wilson", cert: "Responsible Beverage Service", status: "active", expiry: "Aug 10, 2025" },
  { employee: "Sarah Chen", cert: "Food Handler Certificate", status: "expired", expiry: "Mar 15, 2025" },
];

export default function CertificationTracker() {
  return (
    <Card className="border-gray-200">
      <CardContent className="p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Certification Tracker</h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Certification</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expiry Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {certData.map((row, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium text-sm">{row.employee}</TableCell>
                  <TableCell className="text-sm">{row.cert}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={
                      row.status === "active" ? "status-active" :
                      row.status === "expiring_soon" ? "status-expiring" : "status-expired"
                    }>
                      {row.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">{row.expiry}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
