from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_

from database import get_db
from models.memory import MemoryModel, MemoryCreate, MemoryResponse

router = APIRouter(prefix="/api/memory", tags=["Memory"])


@router.get("", response_model=List[MemoryResponse])
def list_memories(
    q: Optional[str] = None,
    type_filter: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(MemoryModel)
    
    if type_filter:
        query = query.filter(MemoryModel.type == type_filter)
        
    if q and q.strip():
        search_pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                MemoryModel.content.ilike(search_pattern),
                MemoryModel.type.ilike(search_pattern),
                MemoryModel.source.ilike(search_pattern)
            )
        )
        
    return query.order_by(desc(MemoryModel.created_at)).all()


@router.post("", response_model=MemoryResponse, status_code=status.HTTP_201_CREATED)
def create_memory(memory_in: MemoryCreate, db: Session = Depends(get_db)):
    memory = MemoryModel(**memory_in.model_dump())
    db.add(memory)
    db.commit()
    db.refresh(memory)
    return memory


@router.get("/{memory_id}", response_model=MemoryResponse)
def get_memory(memory_id: str, db: Session = Depends(get_db)):
    memory = db.query(MemoryModel).filter(MemoryModel.id == memory_id).first()
    if not memory:
        raise HTTPException(status_code=404, detail="Memory item not found")
    return memory


@router.delete("/{memory_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_memory(memory_id: str, db: Session = Depends(get_db)):
    memory = db.query(MemoryModel).filter(MemoryModel.id == memory_id).first()
    if not memory:
        raise HTTPException(status_code=404, detail="Memory item not found")
    
    db.delete(memory)
    db.commit()
    return None
