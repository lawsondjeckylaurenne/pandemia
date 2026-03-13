'use client';

import { useState } from 'react';
import type { MedicationStock, HealthCenter } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { StockForm } from '@/components/forms/stock-form';
import { Trash2, Edit, Plus, AlertTriangle } from 'lucide-react';

interface StocksTableProps {
  stocks: MedicationStock[];
  onAdd: (stock: Partial<MedicationStock>) => void;
  onEdit: (id: string, stock: Partial<MedicationStock>) => void;
  onDelete: (id: string) => void;
  healthCenters: HealthCenter[];
}

export function StocksTable({ stocks, onAdd, onEdit, onDelete, healthCenters }: StocksTableProps) {
  const [open, setOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<MedicationStock | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSubmit = (data: any) => {
    if (editingStock) {
      onEdit(editingStock.id, data);
      setEditingStock(null);
    } else {
      onAdd(data);
    }
    setOpen(false);
  };

  const getHealthCenterName = (id: string) => {
    // On privilégie le nom déjà présent sur le stock, sinon on cherche dans la liste des centres
    const fromList = healthCenters.find((hc) => hc.id === id)?.name;
    return fromList || 'Inconnu';
  };

  const isLowStock = (stock: MedicationStock) => stock.quantity < stock.minimumThreshold;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-primary hover:bg-primary/90 gap-2"
              onClick={() => setEditingStock(null)}
            >
              <Plus className="h-4 w-4" />
              Nouveau Stock
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingStock ? 'Modifier Stock' : 'Nouveau Stock'}
              </DialogTitle>
            </DialogHeader>
            <StockForm initialData={editingStock || undefined} onSubmit={handleSubmit} healthCenters={healthCenters} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stocks de Médicaments ({stocks.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Médicament</TableHead>
                  <TableHead>Centre de Santé</TableHead>
                  <TableHead>Quantité</TableHead>
                  <TableHead>Seuil Min.</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stocks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      Aucun stock trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  stocks.map((stock) => (
                    <TableRow key={stock.id}>
                      <TableCell className="font-medium">{stock.medicationName}</TableCell>
                      <TableCell>{getHealthCenterName(stock.healthCenterId)}</TableCell>
                      <TableCell>
                        {stock.quantity} {stock.unit}
                      </TableCell>
                      <TableCell>{stock.minimumThreshold}</TableCell>
                      <TableCell>
                        {isLowStock(stock) ? (
                          <Badge className="bg-red-100 text-red-800 gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Faible
                          </Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">Normal</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingStock(stock);
                            setOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(stock.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
          <AlertDialogDescription>
            Êtes-vous sûr de vouloir supprimer ce stock ?
          </AlertDialogDescription>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => {
                if (deleteId) onDelete(deleteId);
                setDeleteId(null);
              }}
            >
              Supprimer
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
