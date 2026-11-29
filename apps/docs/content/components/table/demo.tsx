import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type LkTableProps } from "liftkit";

export default function TableDemo(knobs: LkTableProps) {
  return (
    <Table
      {...knobs}
    >
      <TableHeader>
        <TableRow>
          <TableHead>Ride</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Wait</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Skyfall Tower</TableCell>
          <TableCell>Closed</TableCell>
          <TableCell>-</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Cloud Carousel</TableCell>
          <TableCell>Open</TableCell>
          <TableCell>10 min</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Thunder Run</TableCell>
          <TableCell>Delayed</TableCell>
          <TableCell>45 min</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
